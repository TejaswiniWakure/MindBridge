import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Calendar, Clock, Check, X, RefreshCw, ChevronLeft, ChevronRight, Video } from 'lucide-react';

const STATUS_BADGES = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-slate-100 text-slate-700 border-slate-200',
  Cancelled: 'bg-red-50 text-red-600 border-red-200'
};

const isJoinableNow = (apt) => {
  if (apt.status !== 'Confirmed' || !apt.dateStr || !apt.startTime) return false;
  const now = new Date();
  const start = new Date(`${apt.dateStr}T${apt.startTime}:00`);
  const end = apt.endTime
    ? new Date(`${apt.dateStr}T${apt.endTime}:00`)
    : new Date(start.getTime() + (apt.duration || 45) * 60000);
  return now >= new Date(start.getTime() - 10 * 60000) && now <= end;
};

const toDateStr = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const Sessions = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('upcoming'); // upcoming | daily | weekly | monthly
  const [cursorDate, setCursorDate] = useState(new Date());

  // Modal state for Set Time & Accept / Reschedule
  const [modalTarget, setModalTarget] = useState(null);
  const [modalMode, setModalMode] = useState('reschedule'); // 'accept' | 'reschedule'
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const fetchAppointments = async () => {
    try {
      const { data } = await API.get('/therapist/appointments');
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleAction = async (id, action, extra = {}) => {
    try {
      await API.put(`/therapist/appointments/${id}/status`, { action, ...extra });
      addToast(`Appointment updated successfully.`, 'success');
      setModalTarget(null);
      fetchAppointments();
    } catch (err) {
      addToast(err.response?.data?.message || `Failed to ${action} appointment.`, 'error');
    }
  };

  const openTimeModal = (apt, mode) => {
    setModalTarget(apt);
    setModalMode(mode);
    setNewDate(apt.dateStr);
    setNewTime(apt.startTime && apt.startTime !== 'TBD' ? apt.startTime : '');
    loadSlotsForModal(apt.dateStr);
  };

  const loadSlotsForModal = async (dateStr) => {
    if (!dateStr || !user?._id) return;
    setSlotsLoading(true);
    try {
      const { data } = await API.get(`/bookings/availability/${user._id}?date=${dateStr}`);
      setAvailableSlots((data.slots || []).filter((s) => s.available));
    } catch (err) {
      setAvailableSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const shiftDate = (dir) => {
    const next = new Date(cursorDate);
    if (view === 'daily') next.setDate(next.getDate() + dir);
    else if (view === 'weekly') next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setCursorDate(next);
  };

  const selectedStr = toDateStr(cursorDate);

  // Filter appointments by view
  const filteredAppointments = appointments.filter((a) => {
    if (view === 'upcoming') return ['Pending', 'Confirmed'].includes(a.status);
    if (view === 'daily') return a.dateStr === selectedStr;
    if (view === 'weekly') {
      const start = new Date(cursorDate);
      start.setDate(cursorDate.getDate() - cursorDate.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return a.dateStr >= toDateStr(start) && a.dateStr <= toDateStr(end);
    }
    const monthPrefix = selectedStr.slice(0, 7);
    return a.dateStr?.startsWith(monthPrefix);
  });

  // Monthly grid helper
  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Appointment Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Manage bookings, accept requests, and reschedule sessions.</p>
        </div>

        <div className="inline-flex bg-white border border-gray-200 p-1 rounded-xl">
          {['upcoming', 'daily', 'weekly', 'monthly'].map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                view === v ? 'bg-[#0F172A] text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Date Navigator */}
      <div className="bg-white border border-gray-200 rounded-2xl px-5 py-3.5 flex items-center justify-between shadow-sm">
        <button onClick={() => shiftDate(-1)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-[#0F172A]">
            {view === 'daily' && cursorDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            {view === 'weekly' && `Week of ${cursorDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            {view === 'monthly' && cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button
            onClick={() => setCursorDate(new Date())}
            className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            Today
          </button>
        </div>
        <button onClick={() => shiftDate(1)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Monthly Grid */}
      {view === 'monthly' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOffset }).map((_, i) => <div key={`empty-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayApts = appointments.filter((a) => a.dateStr === dStr && a.status !== 'Cancelled');
              const isSelected = dStr === selectedStr;
              return (
                <button
                  key={dStr}
                  onClick={() => {
                    setCursorDate(new Date(year, month, dayNum));
                    setView('daily');
                  }}
                  className={`p-2 rounded-xl border text-left min-h-[58px] transition-colors ${
                    isSelected ? 'border-[#0F172A] bg-slate-50' : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-700 block">{dayNum}</span>
                  {dayApts.length > 0 && (
                    <span className="mt-1 inline-block text-[10px] font-semibold bg-[#0F172A] text-white px-1.5 py-0.5 rounded">
                      {dayApts.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-sm text-slate-500">
            No appointments in this {view} view.
          </div>
        ) : (
          filteredAppointments.map((apt) => (
            <div key={apt._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_BADGES[apt.status] || STATUS_BADGES.Pending}`}>
                    {apt.status}
                  </span>
                  <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                    {apt.sessionType || 'Online'}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar size={12} /> {apt.dateStr}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={12} /> {apt.startTime === 'TBD' ? `Time pending (${apt.duration}m)` : `${apt.startTime} – ${apt.endTime} (${apt.duration}m)`}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">{apt.user?.name || 'Patient'}</h3>
                {apt.reason && <p className="text-xs text-slate-600"><span className="font-semibold">Reason:</span> {apt.reason}</p>}
                {apt.notes && <p className="text-xs text-slate-500"><span className="font-semibold">Notes:</span> {apt.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {apt.status === 'Pending' && (
                  <button
                    onClick={() => openTimeModal(apt, 'accept')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Check size={14} /> Set Time & Accept
                  </button>
                )}
                {apt.status === 'Confirmed' && isJoinableNow(apt) && (
                  <button
                    onClick={() => navigate(`/session/${apt._id}`)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Video size={14} /> Join Now
                  </button>
                )}
                {apt.status === 'Confirmed' && (
                  <button
                    onClick={() => handleAction(apt._id, 'complete')}
                    className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Check size={14} /> Mark Completed
                  </button>
                )}
                {apt.status === 'Completed' && (
                  <button
                    onClick={() => handleAction(apt._id, 'reopen')}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1"
                  >
                    <RefreshCw size={13} /> Undo Completed
                  </button>
                )}
                {['Pending', 'Confirmed'].includes(apt.status) && (
                  <>
                    <button
                      onClick={() => openTimeModal(apt, 'reschedule')}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1"
                    >
                      <RefreshCw size={13} /> Reschedule
                    </button>
                    <button
                      onClick={() => handleAction(apt._id, 'cancel')}
                      className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <X size={14} /> Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Set Time / Reschedule Modal */}
      {modalTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#0F172A]">
                {modalMode === 'accept' ? 'Assign Session Time & Confirm' : 'Reschedule Session'}
              </h3>
              <button onClick={() => setModalTarget(null)} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
            </div>
            <p className="text-xs text-slate-500">Patient: {modalTarget.user?.name}</p>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
              <input
                type="date"
                min={toDateStr(new Date())}
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewTime('');
                  loadSlotsForModal(e.target.value);
                }}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Available Slots</label>
              {slotsLoading ? (
                <p className="text-xs text-slate-400">Checking availability...</p>
              ) : availableSlots.length === 0 ? (
                <p className="text-xs text-slate-500">No preset slots found for this date — you can enter a time below.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.startTime}
                      type="button"
                      onClick={() => setNewTime(slot.startTime)}
                      className={`py-2 rounded-lg text-xs font-semibold border ${
                        newTime === slot.startTime
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-slate-50 text-slate-700 border-gray-200'
                      }`}
                    >
                      {slot.startTime}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Or Enter Custom Time</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <button
              disabled={!newDate || !newTime}
              onClick={() => handleAction(modalTarget._id, modalMode, { date: newDate, startTime: newTime })}
              className="w-full bg-[#0F172A] disabled:opacity-40 text-white py-2.5 rounded-xl text-sm font-semibold"
            >
              {modalMode === 'accept' ? 'Confirm Session Time' : 'Confirm Reschedule'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
