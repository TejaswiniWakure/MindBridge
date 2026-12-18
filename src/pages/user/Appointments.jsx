import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { Calendar, Clock, X, Video } from 'lucide-react';

const isJoinableNow = (apt) => {
  if (apt.status !== 'Confirmed' || !apt.dateStr || !apt.startTime) return false;
  const now = new Date();
  const start = new Date(`${apt.dateStr}T${apt.startTime}:00`);
  const end = apt.endTime
    ? new Date(`${apt.dateStr}T${apt.endTime}:00`)
    : new Date(start.getTime() + (apt.duration || 45) * 60000);
  return now >= new Date(start.getTime() - 10 * 60000) && now <= end;
};

const STATUS_STYLE = {
  Pending: 'bg-amber-50 text-amber-700',
  Confirmed: 'bg-emerald-50 text-emerald-700',
  Completed: 'bg-slate-100 text-slate-700',
  Cancelled: 'bg-red-50 text-red-600'
};

export const Appointments = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const { addToast } = useToast();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await API.get('/bookings').catch(() => ({ data: { bookings: [] } }));
      setAppointments(data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await API.put(`/bookings/${id}/cancel`, { reason: 'Cancelled by patient' });
      addToast('Appointment cancelled.', 'success');
      fetchAppointments();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to cancel appointment.', 'error');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const filtered = appointments.filter((a) => {
    const s = (a.status || '').toLowerCase();
    if (tab === 'upcoming') return ['pending', 'confirmed', 'scheduled', 'upcoming'].includes(s);
    if (tab === 'past') return s === 'completed';
    if (tab === 'cancelled') return ['cancelled', 'no_show'].includes(s);
    return false;
  });

  return (
    <div className="max-w-[1024px] mx-auto px-4 md:px-8 space-y-8 pb-24 animate-in fade-in duration-500 font-sans pt-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EEEEEC] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#181818] tracking-tight mb-1">Appointments</h1>
          <p className="text-sm text-[#555555]">Manage your professional sessions and scheduling.</p>
        </div>
        <div className="flex gap-2 bg-[#EEEEEC] p-1 rounded-xl">
          {['upcoming', 'past', 'cancelled'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 text-xs font-semibold rounded-lg capitalize transition-colors ${
                tab === t ? 'bg-white text-[#181818] shadow-sm' : 'text-[#858585] hover:text-[#181818]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#DCDCDC] rounded-3xl p-12 text-center shadow-sm">
            <div className="w-14 h-14 bg-[#F5F5F2] rounded-full flex items-center justify-center mx-auto mb-4 text-[#858585]">
              <Calendar size={28} />
            </div>
            <h3 className="text-base font-bold text-[#181818] mb-1">No {tab} appointments</h3>
            <p className="text-[#555555] text-sm max-w-sm mx-auto">
              {tab === 'upcoming'
                ? 'You have no upcoming sessions scheduled. Visit the Professionals directory to book one.'
                : `You have no ${tab} sessions in your history.`}
            </p>
          </div>
        ) : (
          filtered.map((apt) => (
            <div key={apt._id} className="bg-white border border-[#DCDCDC] rounded-3xl p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between shadow-sm">
              <div className="flex items-start gap-5">
                <div className="hidden md:flex flex-col items-center justify-center bg-[#F5F5F2] w-16 h-20 rounded-2xl border border-[#EEEEEC] shrink-0">
                  <span className="text-[10px] font-bold text-[#858585] uppercase">
                    {new Date(apt.date).toLocaleDateString(undefined, { month: 'short' })}
                  </span>
                  <span className="text-xl font-bold text-[#181818]">{new Date(apt.date).getDate()}</span>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#181818] bg-[#EEEEEC] px-2.5 py-0.5 rounded-full">
                      {apt.sessionType || apt.type || 'Online'}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${STATUS_STYLE[apt.status] || 'bg-slate-100 text-slate-700'}`}>
                      {apt.status}
                    </span>
                    {apt.fee ? (
                      <span className="text-xs font-medium text-[#555555]">₹{apt.fee} · {apt.paymentStatus || 'Paid'}</span>
                    ) : null}
                  </div>

                  <h4 className="text-lg font-bold text-[#181818]">
                    {apt.therapist?.name || 'Professional Therapist'}
                  </h4>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#555555]">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-[#858585]" /> {apt.dateStr || new Date(apt.date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} className="text-[#858585]" /> {apt.startTime === 'TBD' ? `Time assigned by therapist (${apt.duration || 45} mins)` : `${apt.startTime} – ${apt.endTime} (${apt.duration || 45} mins)`}
                    </span>
                  </div>
                  {apt.reason && <p className="text-xs text-[#555555]">Reason: {apt.reason}</p>}
                </div>
              </div>

              {['Pending', 'Confirmed'].includes(apt.status) && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {apt.status === 'Confirmed' && (
                    isJoinableNow(apt) ? (
                      <button
                        onClick={() => navigate(`/session/${apt._id}`)}
                        className="px-4 py-2 rounded-xl bg-[#202020] hover:bg-[#333333] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Video size={14} /> Join Session
                      </button>
                    ) : (
                      <button
                        disabled
                        className="px-4 py-2 rounded-xl bg-[#F5F5F2] text-[#858585] border border-[#DCDCDC] text-xs font-semibold flex items-center gap-1.5 cursor-not-allowed"
                      >
                        <Clock size={13} /> {apt.dateStr} {apt.startTime}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => handleCancel(apt._id)}
                    className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <X size={14} /> Cancel
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
