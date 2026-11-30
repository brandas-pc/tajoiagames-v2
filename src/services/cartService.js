const { connection } = require('../../database/database');

/**
 * Busca os itens do carrinho (do banco para usuários autenticados ou da sessão para visitantes).
 */
async function getCartState(req) {
  if (!req.session.wishlist) req.session.wishlist = [];
  if (!req.session.guestCart) req.session.guestCart = [];

  if (req.session.userId) {
    const sql = `
      SELECT ic.id_registro, ic.id_item, ic.id_carrinho, ic.quantidade,
             j.id_jogo, j.nome, j.preco, j.imagem, j.Plataforma
      FROM itens_carrinho ic
      INNER JOIN Jogos j ON ic.id_item = j.id_jogo
      WHERE ic.id_carrinho = ?
    `;
    try {
      const items = await connection.queryAsync(sql, [req.session.userId]);
      const list = Array.isArray(items) ? items : [];
      const total = list.reduce(
        (acc, it) => acc + Number(it.preco || 0) * Number(it.quantidade || 1),
        0
      );
      const count = list.reduce((acc, it) => acc + Number(it.quantidade || 1), 0);
      return { items: list, total, count };
    } catch (e) {
      return { items: [], total: 0, count: 0 };
    }
  }

  // Visitante deslogado
  if (req.session.guestCart.length === 0) {
    return { items: [], total: 0, count: 0 };
  }

  try {
    const todosJogos = await connection.queryAsync('SELECT * FROM Jogos');
    const items = req.session.guestCart
      .map((entry) => {
        const jogo = (todosJogos || []).find((j) => Number(j.id_jogo) === Number(entry.id_item));
        if (!jogo) return null;
        return {
          id_item: jogo.id_jogo,
          id_jogo: jogo.id_jogo,
          quantidade: entry.quantidade || 1,
          nome: jogo.nome,
          preco: Number(jogo.preco),
          imagem: jogo.imagem,
          Plataforma: jogo.Plataforma
        };
      })
      .filter(Boolean);

    const total = items.reduce(
      (acc, it) => acc + Number(it.preco || 0) * Number(it.quantidade || 1),
      0
    );
    const count = items.reduce((acc, it) => acc + Number(it.quantidade || 1), 0);
    return { items, total, count };
  } catch (e) {
    return { items: [], total: 0, count: 0 };
  }
}

module.exports = { getCartState };
