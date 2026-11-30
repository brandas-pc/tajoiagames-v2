const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

router.get('/login', authController.renderLogin);
router.post('/logar', authController.loginUser);
router.post('/cadastrar', authController.registerUser);
router.get('/logout', authController.logoutUser);

router.get('/painel-cliente', requireAuth, authController.renderClientPanel);
router.post('/logar/mostrar-pedidos', requireAuth, authController.listClientOrders);

module.exports = router;
