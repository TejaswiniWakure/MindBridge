const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

router.use(protect);

router.get('/', bookingController.getUserAppointments);
router.get('/my-appointments', bookingController.getUserAppointments);
router.get('/availability/:therapistId', bookingController.getTherapistSlots);
router.post('/', bookingController.createBooking);
router.put('/:id/cancel', bookingController.cancelBooking);
router.get('/:id/session-access', bookingController.getSessionAccess);
router.post('/:id/signal', bookingController.postSignal);
router.get('/:id/signal', bookingController.getSignals);

module.exports = router;
