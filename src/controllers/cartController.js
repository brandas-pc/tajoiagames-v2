const { connection } = require('../../database/database');
const { getCartState } = require('../services/cartService');
const { wantsJson } = require('../utils/helpers');

/**
 * POST /adicionar-no-carrinho
 */
async function addToCart(req, res) {
  const idJogo = Number(req.body.idJogo);
  const isJson = wantsJson(req);

  if (!idJogo) {
    if (isJson) return res.status(400).json({ error: 'ID do jogo inválido.' });
    return res.redirect(req.get('Referer') || '/');
  }

  try {
    if (req.session.userId) {
      await connection.queryAsync(
        'INSERT INTO itens_carrinho(id_item, id_carrinho) VALUES(?, ?)',
        [idJogo, req.session.userId]
      );
    } else {
      if (!req.session.guestCart) req.session.guestCart = [];
      const existing = req.session.guestCart.find((i) => Number(i.id_item) === idJogo);
      if (existing) {
        existing.quantidade = (existing.quantidade || 1) + 1;
      } else {
        req.session.guestCart.push({ id_item: idJogo, quantidade: 1 });
      }
    }

    const cart = await getCartState(req);
    if (isJson) {
      return res.json({
        message: 'Jogo adicionado ao carrinho!',
        cartItems: cart.items,
        cartTotal: cart.total,
        cartCount: cart.count
      });
    }

    req.session.flash = { type: 'success', message: 'Jogo adicionado ao seu carrinho!' };
    return res.redirect(req.get('Referer') || '/');
  } catch (err) {
    console.error('Falha ao adicionar o jogo no carrinho:', err);
    if (isJson) return res.status(500).json({ error: 'Erro ao adicionar ao carrinho.' });
    req.session.flash = { type: 'error', message: 'Erro ao adicionar jogo ao carrinho.' };
    return res.redirect('/');
  }
}

/**
 * POST /carrinho/remover
 */
async function removeFromCart(req, res) {
  const idJogo = Number(req.body.idJogo);
  const isJson = wantsJson(req);

  try {
    if (req.session.userId) {
      await connection.queryAsync(
        'DELETE FROM itens_carrinho WHERE id_item = ? AND id_carrinho = ?',
        [idJogo, req.session.userId]
      );
    } else {
      req.session.guestCart = (req.session.guestCart || []).filter(
        (i) => Number(i.id_item) !== idJogo
      );
    }

    const cart = await getCartState(req);
    if (isJson) {
      return res.json({
        message: 'Item removido do carrinho.',
        cartItems: cart.items,
        cartTotal: cart.total,
        cartCount: cart.count
      });
    }

    req.session.flash = { type: 'info', message: 'Item removido do carrinho.' };
    return res.redirect(req.get('Referer') || '/');
  } catch (err) {
    console.error('Erro ao remover item do carrinho:', err);
    return res.redirect(req.get('Referer') || '/');
  }
}

/**
 * POST /carrinho/finalizar
 */
async function checkoutCart(req, res) {
  const metodoPagamento = req.body.metodoPagamento || 'PIX';

  try {
    const cart = await getCartState(req);
    if (!cart.items || cart.items.length === 0) {
      req.session.flash = { type: 'warning', message: 'Seu carrinho está vazio.' };
      return res.redirect('/');
    }

    const result = await connection.queryAsync(
      'INSERT INTO Pedidos (id_usuario, id_endereco, status, metodo_pagamento, total) VALUES (?, ?, ?, ?, ?)',
      [req.session.userId, 1, 'Aprovado', metodoPagamento, cart.total, cart.items]
    );

    await connection.queryAsync('DELETE FROM itens_carrinho WHERE id_carrinho = ?', [
      req.session.userId
    ]);

    req.session.flash = {
      type: 'success',
      message: `Pedido #${result.insertId} confirmado via ${metodoPagamento}! Suas chaves digitais já estão disponíveis.`
    };
    return res.redirect('/painel-cliente');
  } catch (err) {
    console.error('Erro ao finalizar compra:', err);
    req.session.flash = { type: 'error', message: 'Erro ao processar seu pedido.' };
    return res.redirect('/painel-cliente');
  }
}

/**
 * POST /wishlist/toggle
 */
function toggleWishlist(req, res) {
  const idJogo = Number(req.body.idJogo);
  if (!req.session.wishlist) req.session.wishlist = [];

  const idx = req.session.wishlist.indexOf(idJogo);
  let adicionado = false;

  if (idx === -1) {
    req.session.wishlist.push(idJogo);
    adicionado = true;
  } else {
    req.session.wishlist.splice(idx, 1);
  }

  return res.json({
    adicionado,
    wishlist: req.session.wishlist
  });
}

module.exports = {
  addToCart,
  removeFromCart,
  checkoutCart,
  toggleWishlist
};
