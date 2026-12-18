const express = require('express');
const router = express.Router();
const c = require('../controllers/assessmentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/recommended', c.getRecommended);
router.post('/:assessmentId/start', c.startAssessment);
router.get('/attempt/:attemptId', c.getAttempt);
router.post('/attempt/:attemptId/responses', c.saveResponse);
router.post('/attempt/:attemptId/submit', c.submitAttempt);
router.post('/snapshot', c.generateSnapshot);
router.get('/results', c.getResults);

module.exports = router;
