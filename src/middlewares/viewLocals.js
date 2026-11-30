const { getPlatformClasses, formatCurrency } = require('../utils/helpers');
const { getCartState } = require('../services/cartService');

/**
 * Middleware global que injeta variáveis de sessão, carrinho, wishlist e helpers nas views EJS.
 */
async function attachViewLocals(req, res, next) {
  res.locals.user = req.session.userId
    ? {
        id: req.session.userId,
        nome: req.session.userName || 'Jogador',
        email: req.session.userEmail || '',
        adm: Number(req.session.adm || 0) === 1
      }
    : null;

  res.locals.wishlistIds = req.session.wishlist || [];
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;

  res.locals.getPlatformClasses = getPlatformClasses;
  res.locals.formatCurrency = formatCurrency;
  res.locals.buscaAtual = req.query.q || '';
  res.locals.categoriaAtual = req.query.categoria || '';

  const cart = await getCartState(req);
  res.locals.cartItems = cart.items;
  res.locals.cartTotal = cart.total;
  res.locals.cartCount = cart.count;

  next();
}

module.exports = { attachViewLocals };
