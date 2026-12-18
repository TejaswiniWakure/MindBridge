const express = require('express');
const router = express.Router();
const c = require('../controllers/checkInController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', c.createCheckIn);
router.get('/', c.getCheckIns);

module.exports = router;
