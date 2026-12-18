import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { Users, Phone, ShieldAlert, CheckCircle2, Lock, Plus } from 'lucide-react';

export const SupportCircle = () => {
  const [loading, setLoading] = useState(true);
  const [circle, setCircle] = useState([]);
  const { addToast } = useToast();

  useEffect(() => {
    fetchCircle();
  }, []);

  const fetchCircle = async () => {
    try {
      const { data } = await API.get('/support-circle').catch(() => ({ data: { members: [] } }));
      setCircle(data.members || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 space-y-8 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 border-b border-[#EEEEEC] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#181818] tracking-tight mb-1">Support Circle</h1>
          <p className="text-[#555555] text-sm">Manage your trusted contacts and privacy permissions.</p>
        </div>
        <button className="bg-[#181818] text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-[#333333] transition-colors flex items-center gap-2 shadow-sm">
           <Plus size={16} /> Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         <div className="lg:col-span-2 space-y-6">
            {circle.length === 0 ? (
               <div className="bg-white border border-[#DCDCDC] rounded-3xl p-12 text-center shadow-sm">
                  <div className="w-16 h-16 bg-[#F5F5F2] rounded-full flex items-center justify-center mx-auto mb-4 text-[#858585]">
                     <Users size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-[#181818] mb-2">No trusted connections yet</h3>
                  <p className="text-[#555555] text-sm font-medium max-w-sm mx-auto mb-8">
                     Add someone you trust so they can support you when you need them. You always control what they can see.
                  </p>
                  <button className="bg-[#181818] text-white px-8 py-3 rounded-full text-sm font-bold hover:bg-[#333333] transition-colors">
                     Invite Trusted Person
                  </button>
               </div>
            ) : (
               circle.map((member) => (
                  <div key={member._id} className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm">
                     <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-[#EEEEEC] pb-6">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-full bg-[#EEEEEC] flex items-center justify-center text-[#181818] font-bold text-lg">
                              {member.name.charAt(0)}
                           </div>
                           <div>
                              <h4 className="text-lg font-bold text-[#181818]">{member.name}</h4>
                              <p className="text-sm font-medium text-[#555555]">{member.relation} · {member.phone}</p>
                           </div>
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg ${
                           member.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-[#858585]'
                        }`}>
                           {member.status || 'PENDING'}
                        </span>
                     </div>
                     
                     <div>
                        <h5 className="text-xs font-bold text-[#858585] uppercase tracking-widest mb-4 flex items-center gap-2">
                           <Lock size={14} /> Permissions
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="flex items-center gap-3 p-3 bg-[#F5F5F2] rounded-xl border border-[#EEEEEC]">
                              <input type="checkbox" checked={member.permissions?.emergencyAlerts} readOnly className="accent-[#181818] w-4 h-4" />
                              <span className="text-sm font-bold text-[#181818]">Emergency Alerts</span>
                           </div>
                           <div className="flex items-center gap-3 p-3 bg-[#F5F5F2] rounded-xl border border-[#EEEEEC]">
                              <input type="checkbox" checked={member.permissions?.checkInStatus} readOnly className="accent-[#181818] w-4 h-4" />
                              <span className="text-sm font-bold text-[#181818]">Check-in Status</span>
                           </div>
                           <div className="flex items-center gap-3 p-3 bg-[#F5F5F2] rounded-xl border border-[#EEEEEC]">
                              <input type="checkbox" checked={member.permissions?.planProgress} readOnly className="accent-[#181818] w-4 h-4" />
                              <span className="text-sm font-bold text-[#181818]">Plan Progress</span>
                           </div>
                           <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-100 opacity-50">
                              <input type="checkbox" checked={false} disabled className="accent-red-500 w-4 h-4" />
                              <span className="text-sm font-bold text-red-900 line-through">Private Journal</span>
                           </div>
                        </div>
                     </div>
                  </div>
               ))
            )}
         </div>

         {/* EMERGENCY SUPPORT PATHWAY (Point 39) */}
         <div className="lg:col-span-1">
            <div className="bg-red-50 border border-red-100 rounded-3xl p-6 md:p-8 sticky top-8">
               <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-red-500 mb-6 shadow-sm">
                  <ShieldAlert size={24} />
               </div>
               <h3 className="text-xl font-bold text-red-900 mb-3">Emergency Pathway</h3>
               <p className="text-sm font-medium text-red-800/80 mb-8 leading-relaxed">
                  I'm not feeling safe right now. Please provide me with immediate support options.
               </p>
               
               <div className="space-y-3">
                  <button className="w-full bg-white border border-red-200 text-red-900 font-bold py-3.5 rounded-xl hover:bg-red-100 transition-colors shadow-sm text-sm">
                     Contact Trusted Person
                  </button>
                  <button className="w-full bg-red-600 text-white font-bold py-3.5 rounded-xl hover:bg-red-700 transition-colors shadow-sm text-sm">
                     Call Crisis Support
                  </button>
                  <button className="w-full bg-white border border-red-200 text-red-900 font-bold py-3.5 rounded-xl hover:bg-red-100 transition-colors shadow-sm text-sm flex items-center justify-center gap-2">
                     <Phone size={16} /> Contact Professional
                  </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
