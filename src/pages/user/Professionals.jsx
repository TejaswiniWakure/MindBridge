import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { Calendar, Clock, X, CheckCircle2, ShieldCheck } from 'lucide-react';

const REASONS = [
  'Stress & Overwhelm',
  'Anxiety & Worry',
  'Sleep & Recovery',
  'Low Mood',
  'Relationship Support',
  'Personal Growth',
  'Other'
];

export const Professionals = () => {
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  // Booking Modal State
  const [selectedPro, setSelectedPro] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [sessionType, setSessionType] = useState('Online');
  const [reason, setReason] = useState(REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [notes, setNotes] = useState('');

  // Dynamic slot state
  const [slots, setSlots] = useState([]);
  const [slotReason, setSlotReason] = useState('');
  const [availConfig, setAvailConfig] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchProfessionals();
  }, []);

  const fetchProfessionals = async () => {
    try {
      const { data } = await API.get('/professionals');
      setProfessionals(data.professionals || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = async (pro) => {
    setSelectedPro(pro);
    setBookingDate(todayStr);
    setBookingTime('');
    setNotes('');
    setReason(REASONS[0]);
    setCustomReason('');
    await loadSlots(pro._id, todayStr);
  };

  const loadSlots = async (therapistId, dateStr) => {
    if (!therapistId || !dateStr) return;
    setSlotsLoading(true);
    try {
      const { data } = await API.get(`/bookings/availability/${therapistId}?date=${dateStr}`);
      setSlots(data.slots || []);
      setSlotReason(data.reason || '');
      setAvailConfig(data.config || null);
      if (data.config?.sessionTypes?.length) {
        setSessionType(data.config.sessionTypes[0]);
      }
    } catch (err) {
      setSlots([]);
      setSlotReason('Could not load availability.');
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleDateChange = (val) => {
    setBookingDate(val);
    setBookingTime('');
    if (selectedPro) {
      loadSlots(selectedPro._id, val);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!bookingDate) {
      addToast('Please select a date.', 'error');
      return;
    }
    if (slotReason) {
      addToast(slotReason, 'error');
      return;
    }

    const finalReason = reason === 'Other' ? (customReason || 'General Consultation') : reason;
    setBookingLoading(true);
    try {
      await API.post('/bookings', {
        therapistId: selectedPro._id,
        date: bookingDate,
        sessionType,
        reason: finalReason,
        notes
      });
      addToast('Payment complete! Request sent — your therapist will assign the session time.', 'success');
      setSelectedPro(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to book session', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const fee = availConfig?.fee ?? selectedPro?.therapistProfile?.hourlyRate ?? 1000;
  const duration = availConfig?.sessionDuration ?? 45;
  const allowedTypes = availConfig?.sessionTypes || ['Online', 'In-person'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 relative">
      <div>
        <h1 className="text-2xl font-bold text-[#181818] mb-1">Professionals</h1>
        <p className="text-sm text-[#555555]">Connect with verified therapists and book available sessions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {professionals.length === 0 ? (
          <div className="col-span-full text-center p-12 border border-[#DCDCDC] rounded-3xl bg-white shadow-sm">
            <p className="text-sm text-[#858585]">No professionals are currently available for booking.</p>
          </div>
        ) : (
          professionals.map((p) => (
            <div key={p._id} className="p-6 border border-[#DCDCDC] rounded-3xl bg-white shadow-sm flex flex-col justify-between hover:border-[#202020] transition-colors">
              <div className="mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#EEEEEC] flex items-center justify-center text-[#202020] font-bold text-lg">
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#181818]">{p.name}</h3>
                    <p className="text-xs text-[#555555]">
                      {p.therapistProfile?.qualifications || 'Certified Therapist'}
                      {p.therapistProfile?.yearsExperience != null ? ` · ${p.therapistProfile.yearsExperience} yrs exp` : ''}
                    </p>
                    <p className="text-sm font-semibold text-emerald-700 mt-0.5">
                      ₹{p.therapistProfile?.hourlyRate ?? 1000} / session
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#555555] line-clamp-3 mb-3">
                  {p.therapistProfile?.bio || 'Professional therapist dedicated to mental wellbeing.'}
                </p>

                <div className="flex flex-wrap gap-2">
                  {(p.therapistProfile?.specialties || []).map((s, i) => (
                    <span key={i} className="text-xs font-medium bg-[#F6F6F4] text-[#555555] px-2.5 py-1 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => openModal(p)}
                className="w-full py-3 bg-[#202020] text-white rounded-xl text-sm font-semibold hover:bg-[#333333] transition-colors"
              >
                Book Session
              </button>
            </div>
          ))
        )}
      </div>

      {/* Book Session Modal */}
      {selectedPro && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-[#DCDCDC] my-8">
            <div className="flex justify-between items-start mb-5">
              <div>
                <h2 className="text-xl font-bold text-[#181818]">Book Session</h2>
                <p className="text-xs text-[#555555] mt-0.5">Complete the details below to reserve your slot.</p>
              </div>
              <button onClick={() => setSelectedPro(null)} className="text-[#858585] hover:text-[#181818]">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleBook} className="space-y-4">
              {/* 1. Therapist Details */}
              <div className="bg-[#F6F6F4] border border-[#DCDCDC] rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#181818]">{selectedPro.name}</p>
                  <p className="text-xs text-[#555555]">
                    {selectedPro.therapistProfile?.qualifications || 'Therapist'}
                    {selectedPro.therapistProfile?.yearsExperience != null ? ` · ${selectedPro.therapistProfile.yearsExperience} yrs exp` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#181818]">₹{fee}</p>
                  <p className="text-[11px] text-[#858585]">{duration} mins</p>
                </div>
              </div>

              {/* 2. Select Date & 4. Session Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#555555] mb-1.5 flex items-center gap-1">
                    <Calendar size={13} /> Select Date
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={bookingDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#555555] mb-1.5">Session Type</label>
                  <div className="flex gap-2">
                    {allowedTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSessionType(type)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          sessionType === type
                            ? 'bg-[#202020] text-white border-[#202020]'
                            : 'bg-[#F6F6F4] text-[#444444] border-[#DCDCDC]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Time Assignment Notice */}
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5 flex items-center gap-1">
                  <Clock size={13} /> Session Time
                </label>
                {slotsLoading ? (
                  <p className="text-xs text-[#858585] py-1">Checking date availability...</p>
                ) : slotReason ? (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
                    {slotReason}
                  </p>
                ) : (
                  <div className="text-xs text-[#555555] bg-[#F6F6F4] border border-[#DCDCDC] rounded-xl p-3">
                    Your therapist will assign the exact session time after reviewing your request. If you need a specific time or have any questions, you can chat with them in <span className="font-semibold text-[#181818]">Messages</span>.
                  </div>
                )}
              </div>

              {/* 5. Reason for Consultation */}
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Reason for Consultation</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-3 py-2 text-sm"
                >
                  {REASONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                {reason === 'Other' && (
                  <input
                    type="text"
                    placeholder="Specify your reason..."
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="w-full mt-2 border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-3 py-2 text-sm"
                  />
                )}
              </div>

              {/* 6. Additional Notes */}
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Additional Notes (Optional)</label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share any context you'd like the therapist to know..."
                  className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-3 py-2 text-sm resize-none"
                />
              </div>

              {/* 7. Booking Summary */}
              <div className="bg-[#FAFAFA] border border-[#EEEEEC] rounded-2xl p-4 space-y-1.5 text-xs">
                <p className="font-bold text-[#181818] mb-1">Booking Summary</p>
                <div className="flex justify-between text-[#555555]">
                  <span>Date & Time</span>
                  <span className="font-semibold text-[#181818]">{bookingDate || '—'} · Assigned by therapist</span>
                </div>
                <div className="flex justify-between text-[#555555]">
                  <span>Duration & Format</span>
                  <span className="font-semibold text-[#181818]">{duration} mins · {sessionType}</span>
                </div>
                <div className="flex justify-between text-[#181818] font-bold pt-1.5 border-t border-[#EEEEEC]">
                  <span>Total Fee</span>
                  <span>₹{fee}</span>
                </div>
              </div>

              {/* 8. Payment & Confirm */}
              <button
                type="submit"
                disabled={bookingLoading || Boolean(slotReason) || !bookingDate}
                className="w-full py-3.5 bg-[#202020] hover:bg-[#333333] disabled:opacity-40 text-white rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ShieldCheck size={16} />
                {bookingLoading ? 'Processing Payment...' : `Pay ₹${fee} & Confirm Booking`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
