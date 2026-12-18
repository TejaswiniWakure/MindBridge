const Booking = require('../models/Booking');
const User = require('../models/User');
const Notification = require('../models/Notification');
const TherapistClient = require('../models/TherapistClient');
const { getTodayStr, generateSlotsForDate, getAvailabilityConfig, toMinutes, toHHMM } = require('../utils/slotHelper');

exports.getTherapistSlots = async (req, res) => {
  try {
    const { therapistId } = req.params;
    const { date } = req.query;

    const therapist = await User.findById(therapistId).select('name therapistProfile');
    if (!therapist || therapist.role === 'user') {
      return res.status(404).json({ success: false, message: 'Therapist not found' });
    }

    const config = getAvailabilityConfig(therapist);
    if (!date) {
      return res.json({ success: true, config, slots: [] });
    }

    const activeBookings = await Booking.find({
      therapist: therapistId,
      dateStr: date,
      status: { $in: ['Pending', 'Confirmed'] }
    });

    const result = generateSlotsForDate(therapist, date, activeBookings);
    res.json({
      success: true,
      config,
      slots: result.slots,
      reason: result.reason || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to load availability' });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const { therapistId, date, time, sessionType, reason, notes } = req.body;

    if (!therapistId || !date) {
      return res.status(400).json({ success: false, message: 'Therapist and date are required.' });
    }

    // Rule 1: Cannot book a past date
    if (date < getTodayStr()) {
      return res.status(400).json({ success: false, message: 'Cannot book a past date.' });
    }

    const therapist = await User.findById(therapistId);
    if (!therapist || therapist.role !== 'therapist') {
      return res.status(404).json({ success: false, message: 'Therapist not found.' });
    }

    const existingBookings = await Booking.find({
      therapist: therapistId,
      dateStr: date,
      status: { $in: ['Pending', 'Confirmed'] }
    });

    const { slots, config, reason: unavailReason } = generateSlotsForDate(therapist, date, existingBookings);
    if (slots.length === 0 && unavailReason) {
      return res.status(400).json({ success: false, message: unavailReason });
    }

    let startTime = 'TBD';
    let endTime = 'TBD';
    if (time) {
      const chosenSlot = slots.find((s) => s.startTime === time);
      if (!chosenSlot || !chosenSlot.available) {
        return res.status(409).json({ success: false, message: 'This time slot is not available.' });
      }
      startTime = time;
      endTime = toHHMM(toMinutes(time) + config.sessionDuration);
    }

    const chosenType = config.sessionTypes.includes(sessionType)
      ? sessionType
      : (config.sessionTypes[0] || 'Online');

    const booking = await Booking.create({
      user: req.user.id,
      therapist: therapistId,
      date: new Date(`${date}T00:00:00`),
      dateStr: date,
      startTime,
      endTime,
      duration: config.sessionDuration,
      sessionType: chosenType,
      reason: reason || '',
      notes: notes || '',
      fee: config.fee,
      paymentStatus: 'Paid',
      status: 'Pending'
    });

    // Ensure TherapistClient relationship exists so patient appears in My Clients
    await TherapistClient.findOneAndUpdate(
      { therapist: therapistId, client: req.user.id },
      { $setOnInsert: { therapist: therapistId, client: req.user.id, relationshipStatus: 'ACTIVE' } },
      { upsert: true, new: true }
    );

    await Promise.all([
      Notification.create({
        user: req.user.id,
        type: 'appointment',
        title: 'Booking Request Sent',
        message: `Your ${chosenType} session request with ${therapist.name} on ${date} is pending. Your therapist will assign the session time.`,
        link: '/app/appointments'
      }),
      Notification.create({
        user: therapistId,
        type: 'appointment',
        title: 'New Session Request',
        message: `New ${chosenType} session requested for ${date}. Please assign a time and confirm.`,
        link: '/therapist/sessions'
      })
    ]);

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to create booking' });
  }
};

exports.getUserAppointments = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('therapist', 'name email therapistProfile')
      .sort({ dateStr: 1, startTime: 1 });

    res.json({ success: true, bookings, appointments: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id }).populate('therapist', 'name');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.status === 'Cancelled' || booking.status === 'Completed') {
      return res.status(400).json({ success: false, message: `Cannot cancel a ${booking.status.toLowerCase()} booking.` });
    }

    booking.status = 'Cancelled';
    booking.cancelledAt = new Date();
    booking.cancelReason = req.body?.reason || 'Cancelled by patient';
    await booking.save();

    await Notification.create({
      user: booking.therapist._id,
      type: 'appointment',
      title: 'Appointment Cancelled',
      message: `Session on ${booking.dateStr} at ${booking.startTime} was cancelled by the patient.`,
      link: '/therapist/sessions'
    });

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to cancel booking' });
  }
};

// Ephemeral in-memory WebRTC signaling store keyed by bookingId
const sessionSignals = new Map();

const verifySessionParticipant = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId)
    .populate('user', 'name')
    .populate('therapist', 'name');
  if (!booking) return { error: 'Session not found.', status: 404 };

  const isPatient = String(booking.user?._id) === String(userId);
  const isTherapist = String(booking.therapist?._id) === String(userId);
  if (!isPatient && !isTherapist) {
    return { error: 'Unauthorized: you are not a participant in this session.', status: 403 };
  }

  if (booking.status !== 'Confirmed') {
    return { error: `Session is currently ${booking.status}. Only confirmed sessions can be joined.`, status: 403 };
  }

  const now = new Date();
  const start = new Date(`${booking.dateStr}T${booking.startTime}:00`);
  const end = booking.endTime && booking.endTime !== 'TBD'
    ? new Date(`${booking.dateStr}T${booking.endTime}:00`)
    : new Date(start.getTime() + (booking.duration || 45) * 60000);
  const windowStart = new Date(start.getTime() - 10 * 60000);

  if (now < windowStart || now > end) {
    return { error: `Session room is only open from 10 minutes before ${booking.dateStr} ${booking.startTime} until ${booking.endTime}.`, status: 403 };
  }

  return { booking, isTherapist };
};

exports.getSessionAccess = async (req, res) => {
  try {
    const check = await verifySessionParticipant(req.params.id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ success: false, message: check.error });
    }
    const { booking, isTherapist } = check;
    res.json({
      success: true,
      roleInSession: isTherapist ? 'therapist' : 'patient',
      partnerName: isTherapist ? booking.user?.name : booking.therapist?.name,
      booking
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to verify session access' });
  }
};

exports.postSignal = async (req, res) => {
  try {
    const check = await verifySessionParticipant(req.params.id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ success: false, message: check.error });
    }
    const { type, payload } = req.body;
    const key = String(req.params.id);
    if (!sessionSignals.has(key)) {
      sessionSignals.set(key, { messages: [] });
    }
    const store = sessionSignals.get(key);
    if (type === 'reset') {
      // Clear old WebRTC offer/answer/candidates but preserve active join_request
      store.messages = store.messages.filter((m) => m.type === 'join_request');
    } else {
      store.messages.push({
        id: `${Date.now()}_${Math.random()}`,
        from: String(req.user.id),
        type,
        payload,
        ts: Date.now()
      });
      if (store.messages.length > 100) store.messages.shift();

      if (type === 'join_request' && !check.isTherapist) {
        await Notification.create({
          user: check.booking.therapist._id,
          type: 'appointment',
          title: 'Patient Waiting in Video Call',
          message: `${check.booking.user?.name || 'Your patient'} is waiting to be admitted to the session.`,
          link: `/session/${key}`
        });
      }
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Signaling error' });
  }
};

exports.getSignals = async (req, res) => {
  try {
    const check = await verifySessionParticipant(req.params.id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ success: false, message: check.error });
    }
    const since = Number(req.query.since) || 0;
    const store = sessionSignals.get(String(req.params.id)) || { messages: [] };
    const signals = store.messages.filter(
      (m) => m.from !== String(req.user.id) && m.ts > since
    );
    res.json({ success: true, signals });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Signaling fetch error' });
  }
};
