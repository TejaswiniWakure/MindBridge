const TherapistClient = require('../models/TherapistClient');
const User = require('../models/User');
const AssessmentResult = require('../models/AssessmentResult');
const WellnessPlan = require('../models/WellnessPlan');
const Booking = require('../models/Booking');
const CheckIn = require('../models/CheckIn');
const Notification = require('../models/Notification');
const { getTodayStr, getDayName, getAvailabilityConfig, generateSlotsForDate, toMinutes, toHHMM } = require('../utils/slotHelper');

exports.getDashboard = async (req, res) => {
  try {
    const todayStr = getTodayStr();
    const [activeClientsCount, allBookings] = await Promise.all([
      TherapistClient.countDocuments({ therapist: req.user.id, relationshipStatus: 'ACTIVE' }),
      Booking.find({ therapist: req.user.id })
        .populate('user', 'name email')
        .sort({ dateStr: 1, startTime: 1 })
    ]);

    const uniqueBookedClients = new Set(allBookings.map((b) => String(b.user?._id || b.user))).size;
    const upcomingBookings = allBookings.filter(
      (b) => b.dateStr >= todayStr && ['Pending', 'Confirmed'].includes(b.status)
    );
    const pendingBookings = allBookings.filter((b) => b.status === 'Pending');

    const schedule = upcomingBookings.slice(0, 5).map((b) => ({
      _id: b._id,
      dateStr: b.dateStr,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      time: `${b.dateStr} · ${b.startTime}`,
      duration: b.duration || 45,
      clientName: b.user?.name || 'Patient',
      type: b.sessionType || 'Online',
      focus: b.reason || b.status
    }));

    const recentActivity = [...allBookings]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map((b) => ({
        name: b.user?.name || 'Patient',
        time: b.dateStr,
        action: `${b.status} ${b.sessionType || 'Online'} session at ${b.startTime}`
      }));

    res.json({
      success: true,
      stats: {
        activeClients: Math.max(activeClientsCount, uniqueBookedClients),
        sessionsThisWeek: upcomingBookings.length,
        pendingReviews: pendingBookings.length
      },
      schedule,
      recentActivity
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getClients = async (req, res) => {
  try {
    const [relationships, bookings] = await Promise.all([
      TherapistClient.find({ therapist: req.user.id })
        .populate('client', 'name preferredName age gender email riskStatus goals'),
      Booking.find({ therapist: req.user.id })
        .populate('user', 'name preferredName age gender email riskStatus goals')
    ]);

    const clientMap = new Map();
    for (const rel of relationships) {
      if (rel.client) {
        clientMap.set(String(rel.client._id), rel);
      }
    }

    for (const b of bookings) {
      if (b.user && !clientMap.has(String(b.user._id))) {
        clientMap.set(String(b.user._id), {
          _id: b._id,
          therapist: req.user.id,
          client: b.user,
          relationshipStatus: 'ACTIVE'
        });
      }
    }

    res.json({ success: true, clients: Array.from(clientMap.values()) });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getClientDetail = async (req, res) => {
  try {
    const relationship = await TherapistClient.findOne({ 
      therapist: req.user.id, 
      client: req.params.id 
    }).populate('client', 'name preferredName age gender email phone riskStatus goals');

    let clientDoc = relationship?.client;
    if (!clientDoc) {
      const hasBooking = await Booking.findOne({ therapist: req.user.id, user: req.params.id });
      if (!hasBooking) {
        return res.status(404).json({ success: false, message: 'Client not found or not assigned to you' });
      }
      clientDoc = await User.findById(req.params.id).select('name preferredName age gender email phone riskStatus goals');
    }

    const [assessments, plans, checkIns, bookings] = await Promise.all([
      AssessmentResult.find({ user: req.params.id }).sort({ createdAt: -1 }),
      WellnessPlan.find({ user: req.params.id }).sort({ createdAt: -1 }),
      CheckIn.find({ user: req.params.id }).sort({ createdAt: -1 }).limit(5),
      Booking.find({ therapist: req.user.id, user: req.params.id }).sort({ dateStr: 1, startTime: 1 })
    ]);

    res.json({ 
      success: true, 
      client: clientDoc,
      assessments,
      plans,
      checkIns,
      bookings
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const therapist = await User.findById(req.user.id).select('therapistProfile');
    const config = getAvailabilityConfig(therapist);
    res.json({ success: true, availability: config });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAvailability = async (req, res) => {
  try {
    const {
      workingDays,
      startTime,
      endTime,
      breakStart,
      breakEnd,
      sessionDuration,
      sessionTypes,
      blockedDates,
      fee
    } = req.body;

    const therapist = await User.findById(req.user.id);
    if (!therapist) {
      return res.status(404).json({ success: false, message: 'Therapist not found' });
    }

    // Rule 3: Cannot modify availability over an already Confirmed appointment without handling it first
    const todayStr = getTodayStr();
    const confirmedBookings = await Booking.find({
      therapist: req.user.id,
      dateStr: { $gte: todayStr },
      status: 'Confirmed'
    });

    const newDays = Array.isArray(workingDays) ? workingDays : therapist.therapistProfile?.availability?.workingDays || [];
    const newBlocked = Array.isArray(blockedDates) ? blockedDates : [];
    const newStart = toMinutes(startTime || '09:00');
    const newEnd = toMinutes(endTime || '17:00');
    const hasBreak = Boolean(breakStart && breakEnd);
    const bStart = hasBreak ? toMinutes(breakStart) : -1;
    const bEnd = hasBreak ? toMinutes(breakEnd) : -1;

    for (const b of confirmedBookings) {
      const dayName = getDayName(b.dateStr);
      const bStartMins = toMinutes(b.startTime);
      const bEndMins = toMinutes(b.endTime);

      const hitsBlockedDate = newBlocked.includes(b.dateStr);
      const hitsRemovedDay = !newDays.includes(dayName);
      const hitsOutsideHours = bStartMins < newStart || bEndMins > newEnd;
      const hitsBreak = hasBreak && bStartMins < bEnd && bEndMins > bStart;

      if (hitsBlockedDate || hitsRemovedDay || hitsOutsideHours || hitsBreak) {
        return res.status(400).json({
          success: false,
          message: `You have a confirmed appointment on ${b.dateStr} at ${b.startTime}. Please reschedule or cancel it before removing that availability.`
        });
      }
    }

    if (fee !== undefined && fee !== '') {
      therapist.therapistProfile.hourlyRate = Number(fee);
    }
    therapist.therapistProfile.availability = {
      workingDays: newDays,
      startTime: startTime || '09:00',
      endTime: endTime || '17:00',
      breakStart: breakStart || '',
      breakEnd: breakEnd || '',
      sessionDuration: [30, 45, 60].includes(Number(sessionDuration)) ? Number(sessionDuration) : 45,
      sessionTypes: Array.isArray(sessionTypes) && sessionTypes.length ? sessionTypes : ['Online'],
      blockedDates: newBlocked
    };
    therapist.therapistProfile.sessionDuration = `${therapist.therapistProfile.availability.sessionDuration} mins`;

    await therapist.save();
    res.json({ success: true, availability: getAvailabilityConfig(therapist) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Booking.find({ therapist: req.user.id })
      .populate('user', 'name email')
      .sort({ dateStr: 1, startTime: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, date, startTime, cancelReason } = req.body;

    const booking = await Booking.findOne({ _id: id, therapist: req.user.id }).populate('user', 'name');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const therapist = await User.findById(req.user.id);

    if (action === 'accept') {
      const assignedTime = startTime || (booking.startTime !== 'TBD' ? booking.startTime : null);
      if (!assignedTime) {
        return res.status(400).json({ success: false, message: 'Please assign a session time before confirming.' });
      }
      const targetDate = date || booking.dateStr;
      const existing = await Booking.find({
        therapist: req.user.id,
        dateStr: targetDate,
        _id: { $ne: booking._id },
        status: 'Confirmed'
      });
      if (existing.some((b) => b.startTime === assignedTime)) {
        return res.status(409).json({ success: false, message: 'Another confirmed session already occupies that time.' });
      }
      const config = getAvailabilityConfig(therapist);
      booking.dateStr = targetDate;
      booking.date = new Date(`${targetDate}T00:00:00`);
      booking.startTime = assignedTime;
      booking.endTime = toHHMM(toMinutes(assignedTime) + config.sessionDuration);
      booking.duration = config.sessionDuration;
      booking.status = 'Confirmed';
      await booking.save();

      await Notification.create({
        user: booking.user._id,
        type: 'appointment',
        title: 'Appointment Confirmed',
        message: `Your session with ${therapist.name} is confirmed for ${booking.dateStr} at ${booking.startTime}.`,
        link: '/app/appointments'
      });
    } else if (action === 'complete') {
      booking.status = 'Completed';
      await booking.save();
    } else if (action === 'reopen') {
      booking.status = 'Confirmed';
      await booking.save();
    } else if (action === 'cancel') {
      booking.status = 'Cancelled';
      booking.cancelledAt = new Date();
      booking.cancelReason = cancelReason || 'Cancelled by therapist';
      await booking.save();
      await Notification.create({
        user: booking.user._id,
        type: 'appointment',
        title: 'Appointment Cancelled',
        message: `Your session with ${therapist.name} on ${booking.dateStr} at ${booking.startTime} was cancelled.`,
        link: '/app/appointments'
      });
    } else if (action === 'reschedule') {
      if (!date || !startTime) {
        return res.status(400).json({ success: false, message: 'New date and time are required to reschedule.' });
      }
      // Rule 5: Check availability before confirming reschedule
      const existing = await Booking.find({
        therapist: req.user.id,
        dateStr: date,
        _id: { $ne: booking._id },
        status: { $in: ['Pending', 'Confirmed'] }
      });
      const { slots, config, reason } = generateSlotsForDate(therapist, date, existing);
      const slot = slots.find((s) => s.startTime === startTime);
      if (!slot || !slot.available) {
        return res.status(400).json({ success: false, message: reason || 'Selected reschedule slot is unavailable.' });
      }

      booking.date = new Date(`${date}T00:00:00`);
      booking.dateStr = date;
      booking.startTime = startTime;
      booking.endTime = toHHMM(toMinutes(startTime) + config.sessionDuration);
      booking.duration = config.sessionDuration;
      booking.status = 'Confirmed';
      await booking.save();

      await Notification.create({
        user: booking.user._id,
        type: 'appointment',
        title: 'Appointment Rescheduled',
        message: `Your session with ${therapist.name} was rescheduled to ${date} at ${startTime}.`,
        link: '/app/appointments'
      });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action.' });
    }

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
