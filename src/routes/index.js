const express = require('express');
const catalogRoutes = require('./catalogRoutes');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const cartRoutes = require('./cartRoutes');

const router = express.Router();

router.use(catalogRoutes);
router.use(authRoutes);
router.use(adminRoutes);
router.use(cartRoutes);

module.exports = router;
