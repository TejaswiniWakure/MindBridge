const express = require('express');
const router = express.Router();
const c = require('../controllers/onboardingController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/profile', c.getProfile);
router.put('/profile', c.updateProfile);

router.get('/discovery', c.getDiscovery);
router.put('/discovery', c.updateDiscovery);

router.put('/goals', c.updateGoals);
router.get('/status', c.getStatus);
router.put('/complete', c.complete);

module.exports = router;
