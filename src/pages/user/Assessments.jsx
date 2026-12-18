import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { assessmentAPI } from '../../api/endpoints';
import { Loader2, CheckCircle2, ClipboardList, Activity } from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';

export const Assessments = () => {
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { refreshUser } = useAuth();

  useEffect(() => {
    fetchRecommended();
  }, []);

  const fetchRecommended = async () => {
    try {
      const { data } = await assessmentAPI.getRecommended().catch(() => ({ data: { recommended: [] } }));
      setRecommended(data.recommended || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async (id, status, attemptId) => {
    if (status === 'SUBMITTED' || status === 'COMPLETED') return;
    if (starting) return;
    setStarting(true);
    try {
      if (attemptId) {
         navigate(`/app/assessments/${attemptId}`);
      } else {
         const { data } = await assessmentAPI.start(id);
         navigate(`/app/assessments/${data.attemptId}`);
      }
    } catch (err) {
      addToast('Failed to start assessment', 'error');
    } finally {
      setStarting(false);
    }
  };

  const handleGenerateSnapshot = async () => {
    setStarting(true);
    try {
       await assessmentAPI.generateSnapshot();
       await refreshUser();
       navigate('/app/snapshot');
    } catch (err) {
       addToast('Failed to generate snapshot', 'error');
       setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#181818]" />
      </div>
    );
  }

  const allSubmitted = recommended.length > 0 && recommended.every(a => a.status === 'SUBMITTED' || a.status === 'COMPLETED');

  return (
    <div className="max-w-[1024px] mx-auto px-4 md:px-8 space-y-12 pb-24 animate-in fade-in duration-500 font-sans pt-8">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-[#EEEEEC] pb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#181818] tracking-tight mb-2">Recommended Assessments</h1>
          <p className="text-[#555555] font-medium">Complete these screeners to establish your personal baseline.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         
         {/* LEFT PANEL: Context */}
         <div className="lg:col-span-4">
            <div className="bg-[#202020] text-white p-8 md:p-10 rounded-[32px] shadow-sm sticky top-8">
               <div className="w-12 h-12 bg-[#333333] rounded-2xl flex items-center justify-center mb-8">
                  <Activity className="w-6 h-6 text-white" />
               </div>
               <h2 className="text-2xl font-bold mb-4 leading-tight">Establishing Your Baseline</h2>
               <p className="text-[#DCDCDC] text-sm font-medium leading-relaxed">
                  Based on your discovery responses, the system has recommended these specific validated screeners. They will help personalize your wellbeing journey and give you a baseline to measure your progress against.
               </p>
            </div>
         </div>

         {/* RIGHT PANEL: List */}
         <div className="lg:col-span-8 space-y-4">
            {recommended.length === 0 ? (
               <div className="bg-white border border-[#DCDCDC] rounded-[32px] p-12 text-center shadow-sm">
                  <p className="text-[#555555] font-medium text-sm">No assessments currently assigned.</p>
               </div>
            ) : (
               recommended.map((ass, i) => {
                  const isDone = ass.status === 'SUBMITTED' || ass.status === 'COMPLETED';
                  return (
                  <div key={ass.id} className={`p-6 md:p-8 border rounded-[32px] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all shadow-sm ${isDone ? 'bg-[#F5F5F2] border-[#EEEEEC]' : 'bg-white border-[#DCDCDC] hover:border-[#181818]'}`}>
                     
                     <div className="flex items-start gap-4 md:gap-6">
                        <div className={`mt-1 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isDone ? 'bg-[#181818]' : 'bg-[#F5F5F2]'}`}>
                           {isDone ? <CheckCircle2 className="w-6 h-6 text-white" /> : <ClipboardList className="w-6 h-6 text-[#181818]" />}
                        </div>
                        <div>
                           <div className="text-[10px] font-bold text-[#858585] tracking-widest uppercase mb-2">Step {i + 1}</div>
                           <div className="text-lg font-bold text-[#181818] mb-2 leading-snug">
                              {ass.name} ({ass.id})
                           </div>
                           <p className="text-[#555555] text-sm font-medium leading-relaxed max-w-md">{ass.desc}</p>
                        </div>
                     </div>
                     
                     {!isDone ? (
                        <button 
                           disabled={starting}
                           className="w-full md:w-auto whitespace-nowrap px-8 py-3.5 bg-[#181818] text-white text-sm rounded-xl font-bold hover:bg-[#333333] transition-colors shadow-sm"
                           onClick={() => handleStart(ass.id, ass.status, ass.attemptId)}
                        >
                           {ass.status === 'IN_PROGRESS' ? 'Resume' : 'Start'}
                        </button>
                     ) : (
                        <span className="font-bold text-[#181818] bg-white px-6 py-2.5 rounded-xl border border-[#DCDCDC] text-xs shadow-sm flex justify-center shrink-0">
                           Completed
                        </span>
                     )}
                  </div>
               )})
            )}

            {allSubmitted && (
               <div className="mt-8 bg-white border border-[#DCDCDC] p-10 rounded-[32px] shadow-sm text-center animate-in fade-in zoom-in-95">
                  <div className="w-16 h-16 bg-[#181818] rounded-full flex items-center justify-center mx-auto mb-6">
                     <CheckCircle2 className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#181818] mb-3">Assessments Completed</h3>
                  <p className="text-[#555555] text-sm font-medium mb-8 max-w-md mx-auto leading-relaxed">
                     You have finished all required screeners. Your personal baseline is established. You are ready to review your Wellness Snapshot.
                  </p>
                  <button disabled={starting} onClick={handleGenerateSnapshot} className="w-full md:w-auto px-10 py-4 bg-[#181818] text-white rounded-full font-bold shadow-sm hover:bg-[#333333] transition-all flex items-center justify-center gap-2 mx-auto">
                     {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue to Your Wellness Snapshot'}
                  </button>
               </div>
            )}
         </div>
         
      </div>
    </div>
  );
};
