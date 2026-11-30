const { connection } = require('../../database/database');
const { verifyPassword } = require('../utils/helpers');

/**
 * GET /admin
 */
async function renderAdminPage(req, res) {
  if (req.session.userId && Number(req.session.adm) === 1) {
    try {
      const jogos = await connection.queryAsync('SELECT * FROM Jogos');
      return res.render('painel-adm.ejs', { jogos: Array.isArray(jogos) ? jogos : [] });
    } catch (err) {
      return res.render('painel-adm.ejs', { jogos: [] });
    }
  }
  return res.render('admin.ejs');
}

/**
 * POST /admin/login
 */
async function loginAdmin(req, res) {
  const email = (req.body.email || '').trim();
  const senha = req.body.senha || '';

  try {
    const results = await connection.queryAsync(
      'SELECT id_usuario, nomeUsuario, email, senha, administrador FROM Usuarios WHERE email = ? AND administrador = 1',
      [email]
    );

    const admin = results && results[0];
    if (!admin || !verifyPassword(senha, admin.senha)) {
      req.session.flash = {
        type: 'error',
        message: 'Credenciais de administrador inválidas.'
      };
      return res.redirect('/admin');
    }

    req.session.userId = admin.id_usuario;
    req.session.userName = admin.nomeUsuario;
    req.session.userEmail = admin.email;
    req.session.adm = 1;
    req.session.flash = {
      type: 'success',
      message: `Painel Administrativo liberado para ${admin.nomeUsuario}.`
    };
    return res.redirect('/admin');
  } catch (err) {
    console.error('Erro ao realizar login admin:', err);
    req.session.flash = { type: 'error', message: 'Erro interno ao realizar login.' };
    return res.redirect('/admin');
  }
}

/**
 * POST /painel-adm/mostrar-usuarios
 */
async function listRegisteredUsers(req, res) {
  try {
    const results = await connection.queryAsync('CALL procedure_usuarios_registrados');
    return res.json({ usuarios: results[0] || [] });
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    return res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
}

/**
 * POST /painel-adm/mostrar-pedidos
 */
async function listAllOrders(req, res) {
  try {
    const results = await connection.queryAsync('CALL procedure_pedidos_geral');
    return res.json({ pedidos: results[0] || [] });
  } catch (err) {
    console.error('Erro ao buscar pedidos:', err);
    return res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
}

/**
 * GET /painel-adm/listar-jogos
 */
async function listGamesJson(req, res) {
  try {
    const results = await connection.queryAsync('SELECT * FROM Jogos');
    return res.json({ jogos: results || [] });
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao listar jogos' });
  }
}

/**
 * GET /painel-adm/buscar-jogo/:id
 */
async function findGameById(req, res) {
  try {
    const results = await connection.queryAsync('SELECT * FROM Jogos WHERE id_jogo = ?', [
      req.params.id
    ]);
    if (!results || results.length === 0) {
      return res.status(404).json({ message: 'Jogo não encontrado' });
    }
    return res.json(results[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Erro ao buscar jogo' });
  }
}

/**
 * POST /painel-adm/cadastrar-jogo
 */
async function createGame(req, res) {
  const {
    nomeJogo,
    desenvolvedora,
    editora,
    dataLancamento,
    preco,
    categorias,
    plataformas,
    modoDeJogo,
    idiomas,
    descricao,
    sobre,
    requisitos
  } = req.body;

  const imagem = req.file ? `images/${req.file.filename}` : 'images/game_card-1.png';

  try {
    await connection.queryAsync(
      `INSERT INTO Jogos (nome, descricao, desenvolvedor, editora, data_lancamento, preco, Categorias, Plataforma, Modo_de_jogo, Idioma, Sobre, Requisitos_de_Sistema, imagem)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nomeJogo,
        descricao,
        desenvolvedora,
        editora,
        dataLancamento,
        preco,
        categorias,
        plataformas,
        modoDeJogo,
        idiomas,
        sobre,
        requisitos,
        imagem
      ]
    );

    req.session.flash = {
      type: 'success',
      message: `Jogo "${nomeJogo}" cadastrado com sucesso!`
    };
  } catch (err) {
    console.error('Erro ao cadastrar jogo:', err);
    req.session.flash = { type: 'error', message: 'Erro ao cadastrar o jogo.' };
  }

  return res.redirect('/admin');
}

/**
 * POST /painel-adm/alterar-jogo
 */
async function updateGame(req, res) {
  const {
    idJogoAlterar: idJogo,
    nomeJogoAlterar: nomeJogo,
    desenvolvedoraAlterar: desenvolvedora,
    editoraAlterar: editora,
    dataLancamentoAlterar: dataLancamento,
    precoAlterar: preco,
    categoriasAlterar: categorias,
    plataformasAlterar: plataformas,
    modoDeJogoAlterar: modoDeJogo,
    idiomasAlterar: idiomas,
    descricaoAlterar: descricao,
    sobreAlterar: sobre,
    requisitosAlterar: requisitos
  } = req.body;

  const queryWithImg = `UPDATE Jogos SET nome=?, descricao=?, desenvolvedor=?, editora=?, data_lancamento=?, preco=?, Categorias=?, Plataforma=?, Modo_de_jogo=?, Idioma=?, Sobre=?, Requisitos_de_Sistema=?, imagem=? WHERE id_jogo=?`;
  const queryNoImg = `UPDATE Jogos SET nome=?, descricao=?, desenvolvedor=?, editora=?, data_lancamento=?, preco=?, Categorias=?, Plataforma=?, Modo_de_jogo=?, Idioma=?, Sobre=?, Requisitos_de_Sistema=? WHERE id_jogo=?`;

  const baseParams = [
    nomeJogo,
    descricao,
    desenvolvedora,
    editora,
    dataLancamento,
    preco,
    categorias,
    plataformas,
    modoDeJogo,
    idiomas,
    sobre,
    requisitos
  ];

  const params = req.file
    ? [...baseParams, `images/${req.file.filename}`, idJogo]
    : [...baseParams, idJogo];

  try {
    await connection.queryAsync(req.file ? queryWithImg : queryNoImg, params);
    req.session.flash = {
      type: 'success',
      message: `Jogo "${nomeJogo}" atualizado com sucesso!`
    };
  } catch (err) {
    console.error('Erro ao alterar jogo:', err);
    req.session.flash = { type: 'error', message: 'Erro ao atualizar dados do jogo.' };
  }

  return res.redirect('/admin');
}

/**
 * DELETE /painel-adm/deletar-jogo
 */
async function deleteGame(req, res) {
  const { idJogo } = req.body;
  if (!idJogo) {
    return res.status(400).json({ message: 'ID do jogo não fornecido' });
  }

  try {
    const results = await connection.queryAsync('DELETE FROM Jogos WHERE id_jogo = ?', [idJogo]);
    if (results && results.affectedRows === 0) {
      return res.status(404).json({ message: 'Jogo não encontrado para exclusão.' });
    }
    return res.status(200).json({ message: 'Jogo excluído com sucesso!' });
  } catch (err) {
    console.error('Erro ao excluir jogo:', err);
    return res.status(500).json({ message: 'Erro ao excluir o jogo.' });
  }
}

module.exports = {
  renderAdminPage,
  loginAdmin,
  listRegisteredUsers,
  listAllOrders,
  listGamesJson,
  findGameById,
  createGame,
  updateGame,
  deleteGame
};
