const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const toMinutes = (hhmm) => {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const toHHMM = (mins) => {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
};

const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getDayName = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return DAY_NAMES[dt.getDay()];
};

const getAvailabilityConfig = (therapistUser) => {
  const avail = therapistUser?.therapistProfile?.availability || {};
  return {
    workingDays: avail.workingDays?.length ? avail.workingDays : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: avail.startTime || '09:00',
    endTime: avail.endTime || '17:00',
    breakStart: avail.breakStart || '',
    breakEnd: avail.breakEnd || '',
    sessionDuration: Number(avail.sessionDuration) || 45,
    sessionTypes: avail.sessionTypes?.length ? avail.sessionTypes : ['Online', 'In-person'],
    blockedDates: avail.blockedDates || [],
    fee: therapistUser?.therapistProfile?.hourlyRate ?? 1000
  };
};

const generateSlotsForDate = (therapistUser, dateStr, activeBookings = []) => {
  if (!dateStr || dateStr < getTodayStr()) {
    return { slots: [], reason: 'Cannot book a past date.' };
  }

  const config = getAvailabilityConfig(therapistUser);

  if (config.blockedDates.includes(dateStr)) {
    return { slots: [], reason: 'Therapist is unavailable on this date.' };
  }

  const dayName = getDayName(dateStr);
  if (!config.workingDays.includes(dayName)) {
    return { slots: [], reason: `Therapist does not work on ${dayName}s.` };
  }

  const startMins = toMinutes(config.startTime);
  const endMins = toMinutes(config.endTime);
  const dur = config.sessionDuration;
  const hasBreak = Boolean(config.breakStart && config.breakEnd);
  const breakStartMins = hasBreak ? toMinutes(config.breakStart) : -1;
  const breakEndMins = hasBreak ? toMinutes(config.breakEnd) : -1;

  const now = new Date();
  const isToday = dateStr === getTodayStr();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const bookedTimes = new Set(
    activeBookings
      .filter((b) => b.dateStr === dateStr && ['Pending', 'Confirmed'].includes(b.status))
      .map((b) => b.startTime)
  );

  const slots = [];
  for (let t = startMins; t + dur <= endMins; t += dur) {
    const slotEnd = t + dur;
    // Skip break overlap
    if (hasBreak && t < breakEndMins && slotEnd > breakStartMins) {
      continue;
    }
    // Skip past time slots if today
    if (isToday && t <= currentMins) {
      continue;
    }
    const timeStr = toHHMM(t);
    slots.push({
      startTime: timeStr,
      endTime: toHHMM(slotEnd),
      available: !bookedTimes.has(timeStr)
    });
  }

  return { slots, config };
};

module.exports = {
  toMinutes,
  toHHMM,
  getTodayStr,
  getDayName,
  getAvailabilityConfig,
  generateSlotsForDate
};
