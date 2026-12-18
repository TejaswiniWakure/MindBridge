const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const therapistDashController = require('../controllers/therapistDashController');

router.use(protect);
router.use(restrictTo('therapist'));

router.get('/dashboard', therapistDashController.getDashboard);
router.get('/clients', therapistDashController.getClients);
router.get('/clients/:id', therapistDashController.getClientDetail);

// Onboarding: subscription + profile setup
const onboardingController = require('../controllers/therapistOnboardingController');
router.post('/onboarding/profile', onboardingController.setupProfile);

// Availability & Appointments
router.get('/availability', therapistDashController.getAvailability);
router.put('/availability', therapistDashController.updateAvailability);
router.get('/appointments', therapistDashController.getAppointments);
router.put('/appointments/:id/status', therapistDashController.updateAppointment);

module.exports = router;
