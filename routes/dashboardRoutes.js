const express = require('express');
const router = express.Router();
const { protect, requireOnboarding } = require('../middleware/auth');
const { getUnifiedDashboard } = require('../controllers/dashboardController');

router.get('/', protect, requireOnboarding, getUnifiedDashboard);

module.exports = router;
