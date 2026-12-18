import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import { Activity, CheckCircle2, History, Smile, Frown, Meh } from 'lucide-react';

export const Tracking = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState([]);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);
  const { addToast } = useToast();

  const [scores, setScores] = useState({
    mood: 3,
    stress: 3,
    energy: 3,
    sleep: 3
  });
  const [note, setNote] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await API.get('/mood');
      // Sort by newest first
      const sorted = (data.logs || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setHistory(sorted);

      if (sorted.length > 0) {
         const lastCheckIn = new Date(sorted[0].createdAt);
         const today = new Date();
         if (lastCheckIn.toDateString() === today.toDateString()) {
            setHasCheckedInToday(true);
         }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitCheckIn = async () => {
    setSaving(true);
    try {
      await API.post('/mood', { 
        scores: {
           mood: scores.mood,
           stress: scores.stress,
           energy: scores.energy,
           sleep: scores.sleep
        },
        note 
      });
      addToast('Check-in saved successfully!', 'success');
      fetchHistory();
    } catch (err) {
      addToast('Failed to save check-in', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const getEmoji = (val) => {
     if (val <= 2) return <Frown className="w-5 h-5" />;
     if (val === 3) return <Meh className="w-5 h-5" />;
     return <Smile className="w-5 h-5" />;
  };

  const metrics = [
    { key: 'mood', label: 'Mood', desc: 'How are you feeling overall?' },
    { key: 'stress', label: 'Stress', desc: 'How overwhelmed do you feel?' },
    { key: 'energy', label: 'Energy', desc: 'How are your energy levels?' },
    { key: 'sleep', label: 'Sleep', desc: 'How well did you sleep?' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500 font-sans">
      
      {/* HEADER */}
      <div className="mb-2">
        <h1 className="text-2xl md:text-3xl font-bold text-[#181818] mb-1">Daily Check-in</h1>
        <p className="text-[#555555] text-sm font-medium">Track your subjective wellbeing metrics (1-5 scale).</p>
      </div>

      {!hasCheckedInToday ? (
        <div className="bg-white border border-[#DCDCDC] rounded-3xl p-6 md:p-8 shadow-sm space-y-8">
           
           <div className="space-y-6">
              {metrics.map(m => (
                 <div key={m.key} className="space-y-3">
                    <div className="flex justify-between items-end">
                       <div>
                          <h3 className="font-bold text-[#181818]">{m.label}</h3>
                          <p className="text-xs text-[#555555] font-medium">{m.desc}</p>
                       </div>
                       <div className="text-lg font-bold text-[#181818]">{scores[m.key]} <span className="text-xs text-[#858585] font-bold">/ 5</span></div>
                    </div>
                    
                    <div className="flex justify-between gap-2">
                       {[1, 2, 3, 4, 5].map(val => (
                          <button
                             key={val}
                             onClick={() => setScores({...scores, [m.key]: val})}
                             className={`flex-1 py-3 rounded-xl flex justify-center items-center transition-all ${
                                scores[m.key] === val 
                                ? 'bg-[#181818] text-white shadow-md transform scale-[1.02]' 
                                : 'bg-[#EEEEEC] text-[#858585] hover:bg-gray-100'
                             }`}
                          >
                             {getEmoji(val)}
                          </button>
                       ))}
                    </div>
                 </div>
              ))}
           </div>

           <div className="space-y-2">
              <h3 className="font-bold text-[#181818] text-sm">Notes (Optional)</h3>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any specific triggers or thoughts today?"
                className="w-full bg-[#EEEEEC] border border-[#DCDCDC] rounded-xl p-4 text-[#181818] text-sm h-24 resize-none focus:outline-none focus:border-[#181818]"
              />
           </div>

           <button
             onClick={submitCheckIn}
             disabled={saving}
             className="w-full bg-[#181818] hover:bg-[#292929] text-white font-bold py-3.5 rounded-xl transition-all flex justify-center items-center gap-2 shadow-sm"
           >
             {saving ? <LoadingSpinner size="sm" /> : <><CheckCircle2 size={18}/> Submit Check-in</>}
           </button>
        </div>
      ) : (
        <div className="bg-[#F5F5F2] border border-blue-50 rounded-3xl p-10 text-center shadow-sm">
           <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-green-500">
              <CheckCircle2 size={32} />
           </div>
           <h2 className="text-xl font-bold text-[#181818] mb-2">You're all checked in!</h2>
           <p className="text-[#555555] text-sm font-medium">Your daily metrics have been logged successfully. Great consistency.</p>
        </div>
      )}

      {/* HISTORY */}
      <div className="space-y-4 pt-4">
         <h3 className="text-[10px] font-bold tracking-widest text-[#858585] uppercase flex items-center gap-2">
            <History size={14} /> Check-in History
         </h3>

         {history.length === 0 ? (
            <div className="bg-white border border-[#DCDCDC] rounded-2xl p-6 text-center shadow-sm">
               <p className="text-[#858585] font-medium text-sm">No check-in history yet.</p>
            </div>
         ) : (
            <div className="space-y-3">
               {history.map(record => (
                  <div key={record._id} className="bg-white border border-[#DCDCDC] rounded-2xl p-5 shadow-sm">
                     <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#EEEEEC]">
                        <span className="font-bold text-[#181818]">{new Date(record.createdAt).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                        <span className="text-xs text-[#858585] font-bold uppercase tracking-widest">{new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                     </div>
                     <div className="grid grid-cols-4 gap-2 text-center mb-1">
                        <div>
                           <p className="text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-1">Mood</p>
                           <p className="font-bold text-[#181818]">{record.scores?.mood || '-'}</p>
                        </div>
                        <div>
                           <p className="text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-1">Stress</p>
                           <p className="font-bold text-[#181818]">{record.scores?.stress || '-'}</p>
                        </div>
                        <div>
                           <p className="text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-1">Energy</p>
                           <p className="font-bold text-[#181818]">{record.scores?.energy || '-'}</p>
                        </div>
                        <div>
                           <p className="text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-1">Sleep</p>
                           <p className="font-bold text-[#181818]">{record.scores?.sleep || '-'}</p>
                        </div>
                     </div>
                     {record.note && (
                        <div className="mt-4 pt-3 border-t border-[#EEEEEC]">
                           <p className="text-xs font-medium text-[#555555] italic">"{record.note}"</p>
                        </div>
                     )}
                  </div>
               ))}
            </div>
         )}
      </div>

    </div>
  );
};
