import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { assessmentAPI } from '../../api/endpoints';
import { Sparkles, ArrowRight } from 'lucide-react';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const WellbeingSnapshot = () => {
  const [results, setResults] = useState([]);
  const [personalization, setPersonalization] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSnapshot();
  }, []);

  const fetchSnapshot = async () => {
    try {
      const resData = await assessmentAPI.getResults();
      setResults(resData.data.results || []);
      
      const perData = await API.get('/personalization/current');
      setPersonalization(perData.data.personalization);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const getLabel = (id) => {
      if(id === 'PHQ-9') return 'Depression (PHQ-9)';
      if(id === 'GAD-7') return 'Anxiety (GAD-7)';
      if(id === 'PSS-10') return 'Stress (PSS-10)';
      if(id === 'ISI') return 'Sleep (ISI)';
      if(id === 'WHO-5') return 'Wellbeing (WHO-5)';
      return id;
  };

  const domainFormat = (domain) => {
      const formatMap = {
         mood: 'Mood Support',
         anxiety: 'Anxiety Support',
         stress: 'Stress Management',
         sleep: 'Sleep & Routine',
         general_wellbeing: 'General Wellbeing'
      };
      return formatMap[domain] || domain;
  };

  return (
    <div className="h-full bg-transparent text-[#0F172A] p-2 font-sans animate-in fade-in">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* HEADER */}
        <div className="text-center mb-6">
           <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-2">Your Clinical Snapshot</h1>
           <p className="text-slate-500 text-sm max-w-lg mx-auto font-medium">Based on your completed assessments, here are your authentic results and generated focus areas.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 h-full">
           
           {/* Section 1: Raw Authentic Scores */}
           <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm flex flex-col">
               <h2 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-4">Clinical Assessment Results</h2>
               
               <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {results.length > 0 ? results.map((r, i) => (
                     <div key={i} className="flex flex-col gap-1.5 p-4 bg-[#F4F8FB] rounded-xl border border-blue-50 hover:border-gray-300 transition-colors">
                        <div className="flex justify-between items-center">
                           <span className="font-bold text-sm text-[#0F172A]">{getLabel(r.assessmentId)}</span>
                           <span className="font-mono bg-[#0F172A] text-white px-2 py-0.5 rounded text-xs font-bold shadow-sm">
                              {r.totalScore} / {r.maxScore}
                           </span>
                        </div>
                        <div className="flex justify-between items-center text-xs mt-1">
                           <span className="text-slate-500 font-medium">Severity: <span className="font-bold text-[#0F172A] capitalize">{r.severity || 'Unknown'}</span></span>
                           <span className="text-slate-500 font-medium">Risk Level: <span className={`font-bold capitalize ${r.riskLevel === 'high' ? 'text-red-600' : 'text-[#0F172A]'}`}>{r.riskLevel || 'Low'}</span></span>
                        </div>
                     </div>
                  )) : (
                     <p className="text-slate-400 italic text-sm">No assessment data found.</p>
                  )}
               </div>
           </div>

           {/* Section 2: AI Personalization Summary */}
           <div className="bg-[#0F172A] text-white rounded-3xl p-6 shadow-sm border border-[#0F172A] flex flex-col justify-between min-h-[350px]">
               <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2 text-white/50 font-bold tracking-widest uppercase text-[10px] mb-2">
                     <Sparkles size={14} /> Generated Wellness Plan
                  </div>
                  
                  {personalization ? (
                     <>
                        <div>
                           <div className="text-slate-400 text-xs mb-1 font-bold tracking-wide uppercase">Primary Focus Area</div>
                           <div className="text-2xl font-bold text-white">{domainFormat(personalization.primaryDomain)}</div>
                        </div>

                        {personalization.secondaryDomains?.length > 0 && (
                           <div>
                              <div className="text-slate-400 text-xs mb-1 font-bold tracking-wide uppercase">Supporting Areas</div>
                              <div className="flex flex-wrap gap-2 mt-2">
                                 {personalization.secondaryDomains.map(d => (
                                    <span key={d} className="bg-white/10 px-3 py-1.5 rounded-lg text-xs font-bold border border-white/20">
                                       {domainFormat(d)}
                                    </span>
                                 ))}
                              </div>
                           </div>
                        )}

                        <div className="pt-4 mt-4 border-t border-white/10">
                           <p className="text-slate-300 leading-relaxed text-xs font-medium">
                              Your personalized plan has been compiled using these exact scores. Mindwell will track your progress daily to ensure you are meeting your goals.
                           </p>
                        </div>
                     </>
                  ) : (
                     <p className="text-slate-400 italic text-sm mt-4">Personalization engine data pending.</p>
                  )}
               </div>
               
               <button 
                  onClick={() => window.location.href='/app/dashboard'}
                  className="w-full mt-6 bg-white text-[#0F172A] hover:bg-gray-100 rounded-xl py-3.5 text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
               >
                  Continue to Dashboard <ArrowRight size={16} />
               </button>
           </div>
        </div>
        
      </div>
    </div>
  );
};
