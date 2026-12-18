import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Briefcase, Loader2, UserCheck } from 'lucide-react';

const SPECIALTY_OPTIONS = [
  'Anxiety',
  'Stress Management',
  'Depression',
  'Sleep & Recovery',
  'CBT',
  'Relationships',
  'Trauma',
  'Mindfulness'
];

export const TherapistOnboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const isCompleted = user?.therapistProfile?.isCompleted;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    qualifications: user?.therapistProfile?.qualifications || '',
    yearsExperience: user?.therapistProfile?.yearsExperience || '',
    hourlyRate: user?.therapistProfile?.hourlyRate || '',
    specialties: user?.therapistProfile?.specialties || [],
    bio: user?.therapistProfile?.bio || '',
    sessionType: user?.therapistProfile?.sessionType || 'Video',
    sessionDuration: user?.therapistProfile?.sessionDuration || '45 mins'
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleSpecialty = (item) => {
    setFormData((prev) => {
      const exists = prev.specialties.includes(item);
      return {
        ...prev,
        specialties: exists
          ? prev.specialties.filter((s) => s !== item)
          : [...prev.specialties, item]
      };
    });
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    if (formData.specialties.length === 0) {
      addToast('Please select at least one specialty.', 'error');
      return;
    }

    setLoading(true);
    try {
      await API.post('/therapist/onboarding/profile', formData);
      addToast('Application submitted! Pending admin approval.', 'success');
      setTimeout(() => {
        window.location.href = '/therapist/dashboard';
      }, 1000);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit application.', 'error');
      setLoading(false);
    }
  };

  if (isCompleted) {
    return (
      <div className="min-h-screen bg-[#F6F6F4] flex items-center justify-center p-4 font-sans">
        <div className="bg-white p-10 rounded-3xl max-w-md text-center shadow-sm border border-[#DCDCDC]">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-5">
            <UserCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-[#181818] mb-3">Application Pending</h1>
          <p className="text-sm text-[#555555] mb-7 leading-relaxed">
            Your professional application is currently under review by our team. You will be notified once approved.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="px-7 py-3 bg-[#202020] text-white rounded-full text-sm font-semibold hover:bg-[#333333] transition-colors"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F4] text-[#181818] p-4 font-sans animate-in fade-in">
      <div className="max-w-xl mx-auto py-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-[#202020] text-white rounded-2xl mb-4 shadow-sm">
            <Briefcase size={22} />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#181818] mb-2">
            Professional Details
          </h1>
          <p className="text-sm text-[#555555]">
            Share a few key details to verify and list your practice.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-7 md:p-9 shadow-sm border border-[#DCDCDC]">
          <form onSubmit={handleSubmitProfile} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#555555] mb-1.5">
                Qualification & Title
              </label>
              <input
                required
                type="text"
                name="qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                placeholder="e.g. Clinical Psychologist (M.Phil)"
                className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#202020]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">
                  Experience (Years)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  name="yearsExperience"
                  value={formData.yearsExperience}
                  onChange={handleChange}
                  placeholder="e.g. 5"
                  className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#202020]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">
                  Session Fee
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  name="hourlyRate"
                  value={formData.hourlyRate}
                  onChange={handleChange}
                  placeholder="e.g. 1200"
                  className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#202020]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#555555] mb-2">
                Specialties
              </label>
              <div className="flex flex-wrap gap-2">
                {SPECIALTY_OPTIONS.map((item) => {
                  const selected = formData.specialties.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleSpecialty(item)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-[#202020] text-white border-[#202020]'
                          : 'bg-[#F6F6F4] text-[#444444] border-[#DCDCDC] hover:border-[#202020]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#555555] mb-1.5">
                Short Bio
              </label>
              <textarea
                required
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="3"
                placeholder="Briefly describe your approach and who you work with..."
                className="w-full border border-[#DCDCDC] bg-[#F6F6F4] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#202020] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#202020] hover:bg-[#333333] text-white text-sm font-semibold py-3.5 rounded-full transition-all shadow-sm flex items-center justify-center gap-2 mt-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
