const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middlewares/auth');
const { upload } = require('../config/upload');

const router = express.Router();

router.get('/admin', adminController.renderAdminPage);
router.post('/admin/login', adminController.loginAdmin);

router.post('/painel-adm/mostrar-usuarios', requireAdmin, adminController.listRegisteredUsers);
router.post('/painel-adm/mostrar-pedidos', requireAdmin, adminController.listAllOrders);
router.get('/painel-adm/listar-jogos', requireAdmin, adminController.listGamesJson);
router.get('/painel-adm/buscar-jogo/:id', requireAdmin, adminController.findGameById);

router.post(
  '/painel-adm/cadastrar-jogo',
  requireAdmin,
  upload.single('imagemJogo'),
  adminController.createGame
);

router.post(
  '/painel-adm/alterar-jogo',
  requireAdmin,
  upload.single('imagemJogo'),
  adminController.updateGame
);

router.delete('/painel-adm/deletar-jogo', requireAdmin, adminController.deleteGame);

module.exports = router;
