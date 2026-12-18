const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getCurrentPersonalization } = require('../controllers/personalizationController');

router.get('/current', protect, getCurrentPersonalization);

module.exports = router;
