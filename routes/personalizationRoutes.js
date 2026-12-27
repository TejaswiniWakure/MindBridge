const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getCurrentPersonalization, getMotivationalQuote } = require('../controllers/personalizationController');

router.get('/current', protect, getCurrentPersonalization);
router.get('/quote', protect, getMotivationalQuote);

module.exports = router;
