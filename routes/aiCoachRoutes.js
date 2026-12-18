const express = require('express');
const router = express.Router();
const c = require('../controllers/aiCoachController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/chat', c.chat);
router.get('/sessions', c.getSessions);
router.get('/sessions/:id', c.getSession);
router.post('/sessions', c.createSession);

module.exports = router;
