const express = require('express');
const router = express.Router();
const c = require('../controllers/supportCircleController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', c.getCircle);
router.post('/members', c.addMember);
router.put('/members/:memberId', c.updateMember);
router.delete('/members/:memberId', c.removeMember);
router.post('/activity', c.logActivity);

module.exports = router;
