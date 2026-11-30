const express = require('express');
const cartController = require('../controllers/cartController');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

router.post('/adicionar-no-carrinho', cartController.addToCart);
router.post('/carrinho/remover', cartController.removeFromCart);
router.post('/carrinho/finalizar', requireAuth, cartController.checkoutCart);
router.post('/wishlist/toggle', cartController.toggleWishlist);

module.exports = router;
