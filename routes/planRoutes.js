const express = require('express');
const router = express.Router();
const c = require('../controllers/planController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/current', c.getCurrent);
router.get('/current/report', c.getReport);
router.post('/current/approve', c.approvePlan);
router.post('/current/tasks/:taskId/toggle', c.markTask);

module.exports = router;
