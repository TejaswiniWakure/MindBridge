const express = require('express');
const router = express.Router();
const c = require('../controllers/professionalController');
const { protect } = require('../middleware/auth');

router.get('/', protect, c.getProfessionals);

module.exports = router;
