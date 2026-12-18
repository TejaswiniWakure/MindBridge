const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/messageController');

router.use(protect);

router.get('/conversations', c.getConversations);
router.get('/:conversationId', c.getMessages);
router.post('/', c.sendMessage);
router.put('/:id/read', c.markRead);

module.exports = router;
