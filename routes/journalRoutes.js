const express = require('express');
const router = express.Router();
const c = require('../controllers/journalController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', c.create);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.put('/:id', c.update);
router.delete('/:id', c.delete);

module.exports = router;
