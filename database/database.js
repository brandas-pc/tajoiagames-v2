const fs = require('fs');
const path = require('path');
const MySQL = require('mysql2');
const env = require('../src/config/env');
const {
  hashPassword,
  generateActivationKey,
  formatDateTimeNow
} = require('../src/utils/helpers');
const {
  seedUsers,
  seedGames,
  seedReviews,
  seedPedidos
} = require('./seedData');

const localStorePath = path.join(__dirname, 'local_store.json');

function loadLocalStore() {
  if (fs.existsSync(localStorePath)) {
    try {
      const raw = fs.readFileSync(localStorePath, 'utf8');
      return JSON.parse(raw);
    } catch (e) {
      console.error('Erro ao ler local_store.json, recriando store padrão:', e.message);
    }
  }
  const initialStore = {
    usuarios: JSON.parse(JSON.stringify(seedUsers)),
    jogos: JSON.parse(JSON.stringify(seedGames)),
    reviews: JSON.parse(JSON.stringify(seedReviews)),
    pedidos: JSON.parse(JSON.stringify(seedPedidos)),
    itens_carrinho: []
  };
  saveLocalStore(initialStore);
  return initialStore;
}

function saveLocalStore(storeData) {
  try {
    fs.writeFileSync(localStorePath, JSON.stringify(storeData, null, 2), 'utf8');
  } catch (e) {
    // Em ambientes somente-leitura, segue operando em memória sem falhar
  }
}

const store = loadLocalStore();
let useMySQL = false;
let rawConnection = null;

/**
 * Motor SQL embarcado que espelha as queries e Stored Procedures do MySQL
 * quando o servidor MySQL local não está em execução.
 */
function executeLocalQuery(sql, params = [], callback) {
  const q = sql.trim().replace(/\s+/g, ' ');
  try {
    // 1. COUNT(*) FROM Jogos
    if (/^SELECT COUNT\(\*\)\s+AS\s+count\s+FROM\s+Jogos/i.test(q)) {
      return callback(null, [{ count: store.jogos.length }]);
    }

    // 2. SELECT * FROM Jogos WHERE id_jogo = ?
    if (/^SELECT \* FROM Jogos WHERE id_jogo\s*=\s*\?/i.test(q)) {
      const id = Number(params[0]);
      const found = store.jogos.filter((j) => Number(j.id_jogo) === id);
      return callback(null, found);
    }

    // 3. SELECT * FROM Jogos WHERE nome = ?
    if (/^SELECT \* FROM Jogos WHERE nome\s*=\s*\?/i.test(q)) {
      const nome = String(params[0] || '').toLowerCase();
      const found = store.jogos.filter((j) => j.nome.toLowerCase() === nome);
      return callback(null, found);
    }

    // 4. SELECT * FROM Jogos (com média de avaliações calculada)
    if (/^SELECT \* FROM Jogos/i.test(q)) {
      const enriched = store.jogos.map((jogo) => {
        const revs = store.reviews.filter((r) => Number(r.id_jogo) === Number(jogo.id_jogo));
        const avg = revs.length
          ? (revs.reduce((acc, r) => acc + Number(r.rating || 5), 0) / revs.length).toFixed(1)
          : '5.0';
        return {
          ...jogo,
          media_rating: Number(avg),
          total_reviews: revs.length
        };
      });
      return callback(null, enriched);
    }

    // 5. Reviews de um jogo específico
    if (/FROM Reviews r/i.test(q) && /WHERE r\.id_jogo\s*=\s*\?/i.test(q)) {
      const idJogo = Number(params[0]);
      const revs = store.reviews
        .filter((r) => Number(r.id_jogo) === idJogo)
        .map((r) => {
          const user = store.usuarios.find((u) => Number(u.id_usuario) === Number(r.id_usuario));
          return {
            ...r,
            nomeUsuario: user ? user.nomeUsuario : 'Jogador TaJoia'
          };
        })
        .sort((a, b) => Number(b.id_review) - Number(a.id_review));
      return callback(null, revs);
    }

    // 6. Login / Busca de usuário por email
    if (/FROM Usuarios WHERE email\s*=\s*\?/i.test(q)) {
      const email = String(params[0] || '').trim().toLowerCase();
      let matches = store.usuarios.filter((u) => u.email.toLowerCase() === email);

      if (/AND administrador\s*=\s*1/i.test(q)) {
        matches = matches.filter((u) => Number(u.administrador) === 1);
      }
      if (/AND senha\s*=\s*\?/i.test(q)) {
        const rawPass = String(params[1] || '');
        const hashed = hashPassword(rawPass);
        matches = matches.filter((u) => u.senha === rawPass || u.senha === hashed);
      }
      return callback(null, matches);
    }

    // 7. Busca de usuário por id_usuario
    if (/FROM Usuarios WHERE id_usuario\s*=\s*\?/i.test(q)) {
      const id = Number(params[0]);
      const matches = store.usuarios.filter((u) => Number(u.id_usuario) === id);
      return callback(null, matches);
    }

    // 8. INSERT INTO Usuarios
    if (/^INSERT INTO Usuarios/i.test(q)) {
      const [nomeUsuario, email, senha, administrador] = params;
      const newId = store.usuarios.reduce((max, u) => Math.max(max, Number(u.id_usuario)), 0) + 1;
      const novo = {
        id_usuario: newId,
        nomeUsuario,
        email,
        senha,
        administrador: Number(administrador || 0),
        status: 'Ativo',
        data_cadastro: formatDateTimeNow()
      };
      store.usuarios.push(novo);
      saveLocalStore(store);
      return callback(null, { insertId: newId, affectedRows: 1 });
    }

    // 9. Stored Procedures
    if (/^CALL procedure_usuarios_registrados/i.test(q)) {
      const list = store.usuarios.filter((u) => Number(u.administrador) === 0);
      return callback(null, [list]);
    }

    if (/^CALL procedure_pedidos_geral/i.test(q)) {
      const list = store.pedidos
        .map((p) => {
          const u = store.usuarios.find((usr) => Number(usr.id_usuario) === Number(p.id_usuario));
          return {
            ...p,
            nomeUsuario: u ? u.nomeUsuario : `Cliente #${p.id_usuario}`,
            email: u ? u.email : ''
          };
        })
        .sort((a, b) => Number(b.id_pedido) - Number(a.id_pedido));
      return callback(null, [list]);
    }

    if (/^CALL procedure_pedidos_cliente/i.test(q)) {
      let userId = params[0];
      if (userId === undefined) {
        const m = q.match(/procedure_pedidos_cliente\((\d+)\)/i);
        if (m) userId = Number(m[1]);
      }
      const list = store.pedidos
        .filter((p) => Number(p.id_usuario) === Number(userId))
        .sort((a, b) => Number(b.id_pedido) - Number(a.id_pedido));
      return callback(null, [list]);
    }

    // 10. INSERT INTO Jogos
    if (/^INSERT INTO Jogos/i.test(q)) {
      const [
        nome,
        descricao,
        desenvolvedor,
        editora,
        data_lancamento,
        preco,
        Categorias,
        Plataforma,
        Modo_de_jogo,
        Idioma,
        Sobre,
        Requisitos_de_Sistema,
        imagem
      ] = params;
      const newId = store.jogos.reduce((max, j) => Math.max(max, Number(j.id_jogo)), 0) + 1;
      const novoJogo = {
        id_jogo: newId,
        nome,
        descricao,
        desenvolvedor,
        editora,
        data_lancamento,
        preco: Number(preco),
        Categorias,
        Plataforma,
        Modo_de_jogo,
        Idioma,
        Sobre,
        Requisitos_de_Sistema,
        imagem
      };
      store.jogos.push(novoJogo);
      saveLocalStore(store);
      return callback(null, { insertId: newId, affectedRows: 1 });
    }

    // 11. UPDATE Jogos
    if (/^UPDATE Jogos SET/i.test(q)) {
      const hasImage = /imagem\s*=\s*\?/i.test(q);
      const idJogo = Number(params[params.length - 1]);
      const idx = store.jogos.findIndex((j) => Number(j.id_jogo) === idJogo);
      if (idx === -1) return callback(null, { affectedRows: 0 });

      const [
        nome,
        descricao,
        desenvolvedor,
        editora,
        data_lancamento,
        preco,
        Categorias,
        Plataforma,
        Modo_de_jogo,
        Idioma,
        Sobre,
        Requisitos_de_Sistema
      ] = params;

      store.jogos[idx] = {
        ...store.jogos[idx],
        nome,
        descricao,
        desenvolvedor,
        editora,
        data_lancamento,
        preco: Number(preco),
        Categorias,
        Plataforma,
        Modo_de_jogo,
        Idioma,
        Sobre,
        Requisitos_de_Sistema,
        imagem: hasImage ? params[12] : store.jogos[idx].imagem
      };
      saveLocalStore(store);
      return callback(null, { affectedRows: 1 });
    }

    // 12. DELETE FROM Jogos
    if (/^DELETE FROM Jogos WHERE id_jogo\s*=\s*\?/i.test(q)) {
      const idJogo = Number(params[0]);
      const before = store.jogos.length;
      store.jogos = store.jogos.filter((j) => Number(j.id_jogo) !== idJogo);
      saveLocalStore(store);
      return callback(null, { affectedRows: before - store.jogos.length });
    }

    // 13. Carrinho: SELECT, INSERT, DELETE
    if (/FROM itens_carrinho/i.test(q) && /^SELECT/i.test(q)) {
      const userId = Number(params[0]);
      const items = store.itens_carrinho
        .filter((item) => Number(item.id_carrinho) === userId)
        .map((item) => {
          const jogo = store.jogos.find((j) => Number(j.id_jogo) === Number(item.id_item));
          if (!jogo) return null;
          return {
            id_registro: item.id_registro,
            id_item: item.id_item,
            id_carrinho: item.id_carrinho,
            quantidade: item.quantidade || 1,
            id_jogo: jogo.id_jogo,
            nome: jogo.nome,
            preco: Number(jogo.preco),
            imagem: jogo.imagem,
            Plataforma: jogo.Plataforma
          };
        })
        .filter(Boolean);
      return callback(null, items);
    }

    if (/^INSERT INTO itens_carrinho/i.test(q)) {
      const [id_item, id_carrinho] = params.map(Number);
      const existing = store.itens_carrinho.find(
        (i) => Number(i.id_item) === id_item && Number(i.id_carrinho) === id_carrinho
      );
      if (existing) {
        existing.quantidade = (existing.quantidade || 1) + 1;
      } else {
        const newId =
          store.itens_carrinho.reduce((m, i) => Math.max(m, Number(i.id_registro || 0)), 0) + 1;
        store.itens_carrinho.push({
          id_registro: newId,
          id_item,
          id_carrinho,
          quantidade: 1
        });
      }
      saveLocalStore(store);
      return callback(null, { affectedRows: 1 });
    }

    if (/^DELETE FROM itens_carrinho/i.test(q)) {
      if (/WHERE id_item\s*=\s*\?\s*AND\s*id_carrinho\s*=\s*\?/i.test(q)) {
        const [id_item, id_carrinho] = params.map(Number);
        store.itens_carrinho = store.itens_carrinho.filter(
          (i) => !(Number(i.id_item) === id_item && Number(i.id_carrinho) === id_carrinho)
        );
      } else if (/WHERE id_carrinho\s*=\s*\?/i.test(q)) {
        const id_carrinho = Number(params[0]);
        store.itens_carrinho = store.itens_carrinho.filter(
          (i) => Number(i.id_carrinho) !== id_carrinho
        );
      }
      saveLocalStore(store);
      return callback(null, { affectedRows: 1 });
    }

    // 14. INSERT INTO Pedidos
    if (/^INSERT INTO Pedidos/i.test(q)) {
      const [id_usuario, id_endereco, status, metodo_pagamento, total, itensExtras] = params;
      const newId = store.pedidos.reduce((max, p) => Math.max(max, Number(p.id_pedido)), 1000) + 1;
      const itensFormatados = Array.isArray(itensExtras)
        ? itensExtras.map((it) => ({
            id_jogo: it.id_jogo,
            nome: it.nome,
            preco_unitario: Number(it.preco),
            chave_ativacao: generateActivationKey(it.nome)
          }))
        : [];
      const novoPedido = {
        id_pedido: newId,
        id_usuario: Number(id_usuario),
        id_endereco: Number(id_endereco || 1),
        data_pedido: formatDateTimeNow(),
        status: status || 'Aprovado',
        metodo_pagamento: metodo_pagamento || 'PIX',
        total: Number(total),
        itens: itensFormatados
      };
      store.pedidos.push(novoPedido);
      saveLocalStore(store);
      return callback(null, { insertId: newId, affectedRows: 1, pedido: novoPedido });
    }

    // 15. INSERT INTO Reviews
    if (/^INSERT INTO Reviews/i.test(q)) {
      const [id_jogo, id_usuario, rating, comentario] =
        params.length === 3 ? [params[0], params[1], 5, params[2]] : params;
      const newId = store.reviews.reduce((max, r) => Math.max(max, Number(r.id_review || 0)), 0) + 1;
      const novaReview = {
        id_review: newId,
        id_jogo: Number(id_jogo),
        id_usuario: Number(id_usuario),
        rating: Math.min(5, Math.max(1, Number(rating || 5))),
        comentario: String(comentario || '').trim(),
        data_review: formatDateTimeNow()
      };
      store.reviews.push(novaReview);
      saveLocalStore(store);
      return callback(null, { insertId: newId, affectedRows: 1 });
    }

    return callback(null, []);
  } catch (err) {
    return callback(err, null);
  }
}

const connection = {
  connect(callback) {
    const candidate = MySQL.createConnection(env.db);
    candidate.connect((err) => {
      if (err) {
        useMySQL = false;
        console.log(
          '⚠️ MySQL local não detectado — usando banco embarcado (database/local_store.json) com os 15 jogos e procedures.'
        );
        if (callback) callback(null);
      } else {
        useMySQL = true;
        rawConnection = candidate;
        if (callback) callback(null);
      }
    });
  },

  query(sql, params, callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    if (useMySQL && rawConnection) {
      const cleanParams =
        /^INSERT INTO Pedidos/i.test(sql) && Array.isArray(params) && params.length > 5
          ? params.slice(0, 5)
          : params;
      return rawConnection.query(sql, cleanParams, callback);
    }
    return executeLocalQuery(sql, params, callback);
  },

  /**
   * Wrapper baseado em Promise para usar async/await nos controllers.
   */
  queryAsync(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.query(sql, params, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  isUsingMySQL() {
    return useMySQL;
  }
};

module.exports = {
  connection,
  hashPassword,
  generateKey: generateActivationKey
};
