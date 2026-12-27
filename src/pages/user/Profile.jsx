import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserCircle, Loader2, ShieldCheck, Lock, Unlock, Users, Stethoscope, CheckCircle2 } from 'lucide-react';
import { onboardingAPI } from '../../api/endpoints';
import { DOBSelector } from '../../components/ui/DOBSelector';

export const Profile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    name: user?.name || '',
    preferredName: user?.preferredName || '',
    dob: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
    email: user?.email || '',
    mobileNumber: user?.mobileNumber || '',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (profile.dob) {
      const dob = new Date(profile.dob);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      if (isNaN(dob.getTime()) || age < 10) {
        setError('Mindwell is available for ages 10 and above.');
        return;
      }
    }

    setLoading(true);

    try {
      const payload = {
        name: profile.name,
        preferredName: profile.preferredName,
        dateOfBirth: profile.dob,
        mobileNumber: profile.mobileNumber
      };
      
      await onboardingAPI.updateProfile(payload);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const privacyItems = [
     { label: 'Profile Information', status: 'Private', icon: Lock },
     { label: 'Assessment Results', status: 'Private', icon: Lock },
     { label: 'Personal Journal', status: 'Strictly Private', icon: Lock },
     { label: 'AI Conversations', status: 'Strictly Private', icon: Lock },
     { label: 'Wellness Plan', status: 'Private', icon: Lock },
     { label: 'Check-in History', status: 'Private', icon: Lock },
     { label: 'Support Circle Sharing', status: 'Controlled by you', icon: Users },
     { label: 'Professional Sharing', status: 'Controlled by you', icon: Stethoscope, CheckCircle2 },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 space-y-8 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 border-b border-[#EEEEEC] pb-5">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#181818] tracking-tight mb-2">Account & Privacy</h1>
          <p className="text-[#555555] font-medium">Manage your personal details and data sharing preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         
         {/* PROFILE FORM */}
         <div className="bg-white border border-[#DCDCDC] rounded-[32px] p-8 shadow-sm">
           <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-8 flex items-center gap-2">
              <UserCircle size={16} /> Personal Details
           </h3>

           {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">{error}</div>}
           {success && <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-100">Profile updated successfully.</div>}

           <form className="space-y-6" onSubmit={handleSave}>
             <div className="space-y-6">
               <div>
                 <label className="block text-[10px] font-bold tracking-widest uppercase text-[#858585] mb-2">Full Name</label>
                 <input required type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full border border-[#DCDCDC] bg-[#F5F5F2] rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#181818] transition-colors text-sm font-bold text-[#181818]" />
               </div>
               <div>
                 <label className="block text-[10px] font-bold tracking-widest uppercase text-[#858585] mb-2">Preferred Name</label>
                 <input type="text" value={profile.preferredName} onChange={e => setProfile({...profile, preferredName: e.target.value})} className="w-full border border-[#DCDCDC] bg-[#F5F5F2] rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#181818] transition-colors text-sm font-bold text-[#181818]" />
               </div>
               <div>
                 <label className="block text-[10px] font-bold tracking-widest uppercase text-[#858585] mb-2">Date of Birth</label>
                 <DOBSelector value={profile.dob} onChange={val => setProfile({...profile, dob: val})} />
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-bold tracking-widest uppercase text-[#858585] mb-2">Email Address</label>
                    <input type="email" value={profile.email} disabled className="w-full border border-[#EEEEEC] bg-[#F5F5F2] text-[#858585] rounded-xl px-4 py-3.5 focus:outline-none cursor-not-allowed text-sm font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold tracking-widest uppercase text-[#858585] mb-2">Mobile Number</label>
                    <input type="tel" value={profile.mobileNumber} onChange={e => setProfile({...profile, mobileNumber: e.target.value})} className="w-full border border-[#DCDCDC] bg-[#F5F5F2] rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#181818] transition-colors text-sm font-bold text-[#181818]" />
                  </div>
               </div>
             </div>

             <div className="pt-6 border-t border-[#EEEEEC]">
               <button type="submit" disabled={loading} className="w-full bg-[#181818] text-white py-4 rounded-xl font-bold hover:bg-[#333333] transition-colors shadow-sm disabled:opacity-50 flex justify-center items-center gap-2">
                 {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                 Save Changes
               </button>
             </div>
           </form>
         </div>

         {/* PRIVACY CENTER */}
         <div className="space-y-8">
            <div className="bg-[#202020] text-white rounded-[32px] p-8 shadow-sm">
               <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-8 flex items-center gap-2">
                  <ShieldCheck size={16} /> Privacy Center
               </h3>
               
               <p className="text-sm font-medium text-[#DCDCDC] leading-relaxed mb-8">
                  Your data is yours. By default, everything is strictly private. You control what information is shared with your trusted connections.
               </p>

               <div className="space-y-4">
                  {privacyItems.map((item, idx) => {
                     const Icon = item.icon;
                     return (
                        <div key={idx} className="flex items-center justify-between py-3 border-b border-[#333333] last:border-0 last:pb-0">
                           <div className="flex items-center gap-3">
                              <Icon size={16} className="text-[#858585]" />
                              <span className="text-sm font-bold">{item.label}</span>
                           </div>
                           <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md ${
                              item.status.includes('Private') ? 'bg-[#333333] text-[#858585]' : 'bg-emerald-900/30 text-emerald-400'
                           }`}>
                              {item.status}
                           </span>
                        </div>
                     );
                  })}
               </div>
            </div>

            <div className="bg-white border border-[#DCDCDC] rounded-[32px] p-8 shadow-sm">
               <h4 className="text-sm font-bold text-[#181818] mb-4">Professional Data Sharing</h4>
               <p className="text-xs font-medium text-[#555555] mb-6">
                  For each connected professional (Therapist), you explicitly grant permissions.
               </p>
               <div className="space-y-2">
                  <div className="flex gap-2 text-sm font-medium">
                     <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                     <span className="text-[#181818]"><b>Shared if permitted:</b> Assessment Summary, Plan Progress</span>
                  </div>
                  <div className="flex gap-2 text-sm font-medium">
                     <Lock size={16} className="text-[#858585] shrink-0 mt-0.5" />
                     <span className="text-[#181818]"><b>Never shared:</b> Private Journal, AI Conversations</span>
                  </div>
               </div>
            </div>
         </div>

      </div>
    </div>
  );
};
