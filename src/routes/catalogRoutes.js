const express = require('express');
const catalogController = require('../controllers/catalogController');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

router.get('/', catalogController.renderHome);
router.get('/single-product/:nomeJogo', catalogController.renderSingleProduct);
router.post('/single-product/avaliar', requireAuth, catalogController.addReview);

module.exports = router;
