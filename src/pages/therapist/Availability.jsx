import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useToast } from '../../components/ui/Toast';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Calendar, Clock, Loader2, Plus, X } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DURATIONS = [30, 45, 60];
const TYPES = ['Online', 'In-person'];

export const TherapistAvailability = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [blockInput, setBlockInput] = useState('');

  const [form, setForm] = useState({
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '09:00',
    endTime: '17:00',
    breakStart: '13:00',
    breakEnd: '14:00',
    sessionDuration: 45,
    fee: 1000,
    sessionTypes: ['Online', 'In-person'],
    blockedDates: []
  });

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const { data } = await API.get('/therapist/availability');
        if (data.availability) {
          setForm({
            workingDays: data.availability.workingDays || [],
            startTime: data.availability.startTime || '09:00',
            endTime: data.availability.endTime || '17:00',
            breakStart: data.availability.breakStart || '',
            breakEnd: data.availability.breakEnd || '',
            sessionDuration: data.availability.sessionDuration || 45,
            fee: data.availability.fee ?? 1000,
            sessionTypes: data.availability.sessionTypes || ['Online'],
            blockedDates: data.availability.blockedDates || []
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAvailability();
  }, []);

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day]
    }));
  };

  const toggleType = (type) => {
    setForm((prev) => {
      const exists = prev.sessionTypes.includes(type);
      if (exists && prev.sessionTypes.length === 1) return prev; // Keep at least one
      return {
        ...prev,
        sessionTypes: exists
          ? prev.sessionTypes.filter((t) => t !== type)
          : [...prev.sessionTypes, type]
      };
    });
  };

  const addBlockedDate = () => {
    if (!blockInput) return;
    if (!form.blockedDates.includes(blockInput)) {
      setForm((prev) => ({
        ...prev,
        blockedDates: [...prev.blockedDates, blockInput].sort()
      }));
    }
    setBlockInput('');
  };

  const removeBlockedDate = (dateStr) => {
    setForm((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((d) => d !== dateStr)
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.workingDays.length === 0) {
      addToast('Select at least one working day.', 'error');
      return;
    }
    setSaving(true);
    try {
      await API.put('/therapist/availability', form);
      addToast('Availability & schedule saved!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update availability.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Availability & Schedule</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure your working days, hours, breaks, and consultation settings.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        {/* Working Days */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2.5">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => {
              const active = form.workingDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-50 text-slate-600 border-gray-200 hover:border-slate-400'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Working Hours & Break Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
              <Clock size={13} /> Working Hours
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Break Time (Optional)</label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={form.breakStart}
                onChange={(e) => setForm({ ...form, breakStart: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="time"
                value={form.breakEnd}
                onChange={(e) => setForm({ ...form, breakEnd: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* Session Duration, Fee, Session Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Session Duration</label>
            <div className="flex gap-2">
              {DURATIONS.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setForm({ ...form, sessionDuration: dur })}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    form.sessionDuration === dur
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-50 text-slate-600 border-gray-200'
                  }`}
                >
                  {dur}m
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Session Fee (₹)</label>
            <input
              type="number"
              min="0"
              required
              value={form.fee}
              onChange={(e) => setForm({ ...form, fee: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Session Type</label>
            <div className="flex gap-2">
              {TYPES.map((type) => {
                const active = form.sessionTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-slate-50 text-slate-600 border-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Block Dates */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
            <Calendar size={13} /> Block Dates (Holidays / Unavailable)
          </label>
          <div className="flex gap-2 max-w-sm">
            <input
              type="date"
              min={todayStr}
              value={blockInput}
              onChange={(e) => setBlockInput(e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
            />
            <button
              type="button"
              onClick={addBlockedDate}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1"
            >
              <Plus size={14} /> Block
            </button>
          </div>
          {form.blockedDates.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {form.blockedDates.map((d) => (
                <span key={d} className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-medium">
                  {d}
                  <button type="button" onClick={() => removeBlockedDate(d)} className="hover:text-red-900">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0F172A] hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            Save Availability
          </button>
        </div>
      </form>
    </div>
  );
};
