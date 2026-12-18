import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight, CheckCircle2, Sparkles, X, Target, Brain, Flag, ChevronRight } from 'lucide-react';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [showCompletionPopup, setShowCompletionPopup] = useState(true);
  const [showPlanPopup, setShowPlanPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      
      {/* 1. WELCOME HEADER */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold mb-4 shadow-sm">
          <CheckCircle2 size={14} className="text-emerald-500" /> 
          Initial Assessment Complete
        </div>
        <h1 className="text-2xl font-bold text-[#181818] tracking-tight mb-1.5">
          Good morning, {user?.name?.split(' ')[0] || 'User'}
        </h1>
        <p className="text-[#555555] text-sm max-w-2xl leading-relaxed">
          We've processed your responses. Here is your personalized starting point.
        </p>
      </div>

      {/* Subtle architectural divider */}
      <div className="w-full h-px bg-[#DCDCDC] mb-8"></div>

      {/* SECTION 1: FOCUS & RESULTS */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        
        {/* Dark Feature Card */}
        <div className="w-full md:w-7/12 bg-gradient-to-br from-[#18181B] to-[#27272A] text-white p-6 md:p-7 rounded-2xl shadow-lg flex flex-col justify-between relative overflow-hidden group border border-[#3F3F46]">
           <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                 <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg mb-4">
                    <Target size={13} className="text-[#DCDCDC]" />
                    <span className="text-xs font-medium text-white">Primary Focus</span>
                 </div>
                 <h3 className="text-2xl md:text-3xl font-bold mb-3 text-white tracking-tight leading-snug">Stress & Recovery</h3>
                 <p className="text-[#A1A1AA] text-sm leading-relaxed max-w-md mt-2">
                    Managing everyday stress and feeling overwhelmed is currently your most relevant area of focus.
                 </p>
              </div>
              
              <div className="mt-6">
                 <p className="text-xs font-medium text-[#A1A1AA] mb-2.5">Supporting Areas</p>
                 <div className="flex items-center gap-2">
                    <span className="bg-white/10 text-white text-xs font-medium px-3 py-1.5 rounded-lg">Sleep</span>
                    <span className="bg-white/10 text-white text-xs font-medium px-3 py-1.5 rounded-lg">Focus</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Editorial Panel */}
        <div className="w-full md:w-5/12 bg-white border border-[#DCDCDC] p-6 md:p-7 rounded-2xl shadow-sm flex flex-col justify-between">
           <div>
              <div className="w-9 h-9 bg-[#F5F5F2] rounded-xl flex items-center justify-center mb-4">
                 <Brain size={18} className="text-[#181818]" />
              </div>
              <p className="text-xs font-semibold text-[#666666] uppercase tracking-wider mb-3">What Your Results Suggest</p>
              
              <ul className="space-y-3 mb-5">
                 <li className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#181818] mt-2 shrink-0"></div>
                    <p className="text-[#333333] text-sm leading-relaxed">
                       Stress is frequently interrupting your daily routines.
                    </p>
                 </li>
                 <li className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#181818] mt-2 shrink-0"></div>
                    <p className="text-[#333333] text-sm leading-relaxed">
                       Restoration and sleep quality may be directly impacted.
                    </p>
                 </li>
              </ul>
           </div>
           
           <div className="pt-3.5 border-t border-[#EEEEEC] flex items-center gap-2 text-xs font-medium text-[#71717A]">
              <Sparkles size={13} /> Personalized Analysis
           </div>
        </div>
      </div>

      {/* SECTION 2: WHY THIS IS YOUR CURRENT FOCUS (Evidence Strip) */}
      <div className="mb-8 bg-white border border-[#DCDCDC] rounded-2xl p-6 md:p-7 shadow-sm">
         <h2 className="text-xs font-semibold tracking-wider text-[#555555] uppercase mb-4">
            Why This Is Your Current Focus
         </h2>
         
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1 */}
            <div className="bg-[#F5F5F2] p-4 rounded-xl relative">
               <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-5 h-5 bg-white rounded-full border border-[#DCDCDC] z-10">
                  <ChevronRight size={11} className="text-[#858585]" />
               </div>
               <p className="text-xs font-medium text-[#71717A] mb-1">Your Goal</p>
               <p className="text-sm font-bold text-[#181818]">Stress Management</p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#F5F5F2] p-4 rounded-xl relative">
               <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-5 h-5 bg-white rounded-full border border-[#DCDCDC] z-10">
                  <ChevronRight size={11} className="text-[#858585]" />
               </div>
               <p className="text-xs font-medium text-[#71717A] mb-1">Discovery</p>
               <p className="text-sm font-bold text-[#181818]">Overwhelmed</p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#18181B] p-4 rounded-xl relative text-white">
               <p className="text-xs font-medium text-[#A1A1AA] mb-1">Assessment</p>
               <p className="text-sm font-bold text-white">PSS-10 Screener</p>
            </div>
         </div>
      </div>

      {/* SECTION 3: YOUR STARTING POINT (Metric Card) */}
      <div className="mb-8">
         <h2 className="text-xs font-semibold tracking-wider text-[#555555] uppercase mb-3 ml-1">
            Your Starting Point
         </h2>
         
         <div className="bg-white border border-[#DCDCDC] rounded-2xl p-6 md:p-7 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               
               <div className="flex items-center gap-4 md:w-1/3">
                  <div className="w-11 h-11 bg-[#F5F5F2] rounded-xl flex items-center justify-center shrink-0">
                     <Flag size={18} className="text-[#181818]" />
                  </div>
                  <div>
                     <p className="text-xs font-medium text-[#71717A] mb-0.5">Score Result</p>
                     <p className="text-2xl font-bold text-[#181818]">24 <span className="text-sm font-normal text-[#858585]">/ 40</span></p>
                  </div>
               </div>
               
               {/* Visual Scale Indicator */}
               <div className="md:w-1/3">
                  <div className="flex justify-between text-xs font-medium text-[#71717A] mb-2">
                     <span>Low</span>
                     <span className="text-[#181818] font-semibold">Moderate</span>
                     <span>High</span>
                  </div>
                  <div className="flex h-2 w-full gap-1">
                     <div className="flex-1 bg-[#EEEEEC] rounded-l-full"></div>
                     <div className="flex-1 bg-[#181818] rounded-sm relative">
                        <div className="absolute -top-[3px] right-1/2 translate-x-1/2 w-1 h-[14px] bg-[#181818] rounded-full ring-2 ring-white"></div>
                     </div>
                     <div className="flex-1 bg-[#EEEEEC] rounded-r-full"></div>
                  </div>
               </div>

               <div className="md:w-1/3 flex flex-col items-start md:items-end border-t md:border-t-0 border-[#EEEEEC] pt-4 md:pt-0">
                  <div className="flex items-center gap-2 bg-[#F5F5F2] px-3 py-1.5 rounded-lg mb-1.5">
                     <CheckCircle2 size={14} className="text-[#181818]" />
                     <p className="text-xs font-semibold text-[#181818]">Baseline Saved</p>
                  </div>
                  <p className="text-xs text-[#71717A]">
                     Screening result · Not a diagnosis
                  </p>
               </div>
            </div>
         </div>
      </div>

      {/* SECTION 4: WHAT HAPPENS NEXT */}
      <div className="bg-[#18181B] text-white border border-[#3F3F46] p-6 md:p-8 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg relative overflow-hidden">
         <div className="relative z-10">
            <h2 className="text-xs font-semibold tracking-wider text-[#A1A1AA] uppercase mb-2">
               What Happens Next
            </h2>
            <p className="font-semibold text-lg md:text-xl max-w-md leading-snug">
               Your Wellness Plan has been compiled and is ready for review.
            </p>
         </div>
         <button 
            onClick={() => setShowPlanPopup(true)} 
            className="relative z-10 group flex items-center justify-center gap-2 px-6 py-3 bg-white text-[#181818] rounded-full font-semibold text-sm hover:bg-[#F5F5F2] transition-all shadow-sm shrink-0"
         >
            Open Wellness Plan 
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
         </button>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* POPUP 1: Assessment Completion */}
      {/* ------------------------------------------------------------------ */}
      {showCompletionPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F5F5F2]/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white border border-[#DCDCDC] w-full max-w-[420px] rounded-[28px] p-8 shadow-2xl relative animate-in zoom-in-95 duration-500">
            <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-[14px] flex items-center justify-center mb-5 shadow-sm">
              <CheckCircle2 size={24} />
            </div>
            
            <h3 className="text-[22px] font-extrabold text-[#111111] mb-2 tracking-tight">Assessment Completed</h3>
            <p className="text-[#555555] text-[13px] font-medium mb-6 leading-relaxed">
               Your wellbeing assessment is finished. We've compiled your responses to create your initial snapshot.
            </p>
            
            <div className="bg-[#111111] text-white rounded-[18px] p-5 mb-6 shadow-sm">
               <p className="text-[9px] font-bold tracking-widest text-[#858585] uppercase mb-1.5">Your Current Focus</p>
               <p className="text-[22px] font-extrabold mb-2 tracking-tight">Stress & Recovery</p>
               <p className="text-[9px] font-bold tracking-widest text-[#858585] uppercase leading-relaxed opacity-70">
                  This does not mean you have been diagnosed with a mental health condition. Your result is a screening-based starting point.
               </p>
            </div>

            <div className="flex flex-col gap-2.5">
               <button onClick={() => setShowCompletionPopup(false)} className="w-full bg-white text-[#111111] border border-[#DCDCDC] py-3.5 rounded-full font-bold text-[13px] hover:bg-[#F5F5F2] transition-colors flex items-center justify-center gap-2 shadow-sm">
                  View My Wellbeing Snapshot <ArrowRight size={14} />
               </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* POPUP 2: Plan Creation */}
      {/* ------------------------------------------------------------------ */}
      {showPlanPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-[420px] rounded-[28px] p-8 shadow-2xl relative animate-in zoom-in-95 duration-500">
            <button onClick={() => setShowPlanPopup(false)} className="absolute top-5 right-5 text-[#858585] hover:text-[#111111] transition-colors"><X size={18}/></button>
            
            <div className="w-12 h-12 bg-[#111111] text-white rounded-[14px] flex items-center justify-center mb-5 shadow-sm">
              <Sparkles size={20} />
            </div>
            
            <h3 className="text-[22px] font-extrabold text-[#111111] mb-2 tracking-tight">Your Plan Is Ready</h3>
            <p className="text-[#555555] font-medium mb-6 leading-relaxed text-[13px]">
               We've generated your starting program based on your baseline data.
            </p>
            
            <div className="bg-[#F5F5F2] border border-[#DCDCDC] rounded-[18px] p-5 mb-6">
               <h4 className="text-[16px] font-extrabold mb-1.5 text-[#111111] tracking-tight">15-Day Stress & Recovery Plan</h4>
               <p className="text-[#555555] text-[12px] font-medium leading-relaxed">
                  A structured sequence designed around practical activities that fit into your daily routine.
               </p>
            </div>

            <button onClick={() => navigate('/app/wellness-plan')} className="w-full bg-[#111111] text-white py-3.5 rounded-full font-bold text-[13px] hover:bg-[#333333] transition-colors flex items-center justify-center gap-2 shadow-lg">
               Start My Plan <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
      
    </div>
  );
};
