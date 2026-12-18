const express = require('express');
const router = express.Router();
const c = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/summary', c.summary);

module.exports = router;
