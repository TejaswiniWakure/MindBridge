import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, CheckCircle2, Circle, ArrowRight, Clock, Target, LayoutGrid, Calendar, Activity, Sparkles, Map } from 'lucide-react';
import { motion } from 'framer-motion';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const MyPlan = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [plan, setPlan] = useState({
    status: 'ACTIVE',
    title: '15-Day Stress & Recovery',
    description: 'A structured program designed to help you build practical strategies for managing stress, overwhelm and recovery.',
    builtFrom: 'Stress Goal · Discovery · PSS-10',
    duration: 15,
    currentDay: 1,
    assignedActivities: 45,
    completedActivities: 0,
    phases: [
      { name: 'Foundation', days: 'Days 1–5' },
      { name: 'Build', days: 'Days 6–10' },
      { name: 'Practice', days: 'Days 11–15' }
    ],
    todayItems: [
      {
        id: '1', time: '09:00', period: 'MORNING', type: 'READ / AUDIO', 
        title: 'Box Breathing Audio Guide', duration: '5 min', 
        desc: 'A short guided breathing exercise to help you slow down and reset your attention.',
        completed: false
      },
      {
        id: '2', time: '13:00', period: 'AFTERNOON', type: 'ACTIVITY', 
        title: 'Daily Stress Application', duration: '5 min', 
        desc: 'Notice one stressful moment during your day and record how you responded.',
        completed: false
      },
      {
        id: '3', time: '20:00', period: 'EVENING', type: 'REFLECTION', 
        title: 'The 5-Minute Reset', duration: '5 min', 
        desc: 'Review your day and identify one thing you would like to let go of.',
        completed: false
      }
    ]
  });

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  const handleToggleItem = (id) => {
    setPlan(prev => {
      const newItems = prev.todayItems.map(item => 
        item.id === id ? { ...item, completed: !item.completed } : item
      );
      const todayCompleted = newItems.filter(i => i.completed).length;
      const previouslyCompleted = prev.completedActivities - prev.todayItems.filter(i => i.completed).length;
      return { 
        ...prev, 
        todayItems: newItems,
        completedActivities: previouslyCompleted + todayCompleted
      };
    });
  };

  const handleActivate = () => {
    setPlan(prev => ({ ...prev, status: 'ACTIVE' }));
  };

  if (loading) return <LoadingSpinner fullPage />;

  const todayCompletedCount = plan.todayItems.filter(i => i.completed).length;
  const todayTotalCount = plan.todayItems.length;
  const todayPercent = Math.round((todayCompletedCount / todayTotalCount) * 100) || 0;
  const totalPercent = Math.round((plan.completedActivities / plan.assignedActivities) * 100) || 0;
  const isTodayComplete = todayCompletedCount === todayTotalCount;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-[1000px] mx-auto px-4 md:px-8 pb-32 font-sans pt-8 text-[#111111]"
    >
      
      {/* 1. TOP HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#181818] mb-1">Wellness Plan</h1>
          <p className="text-[#555555] text-sm">Your personalized path based on your wellbeing journey</p>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          <button onClick={() => alert('PDF Generation would trigger here')} className="bg-white border border-[#DCDCDC] text-[#111111] px-4 py-2 rounded-xl text-xs font-semibold hover:bg-[#F5F5F2] transition-colors flex items-center justify-center gap-2 shadow-sm">
             <Download size={14} /> Download Plan
          </button>
          
          {plan.status === 'DRAFT' ? (
             <button onClick={handleActivate} className="bg-[#111111] text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-[#333333] transition-colors shadow-sm">
                Approve & Activate
             </button>
          ) : (
             <div className="flex items-center gap-2 bg-white border border-[#DCDCDC] pl-3 pr-1 py-1 rounded-xl shadow-sm">
                <span className="text-[11px] font-medium text-[#71717A] uppercase tracking-wider">Active</span>
                <span className="bg-[#111111] text-white px-3 py-1.5 rounded-lg text-xs font-semibold">Day {plan.currentDay} of {plan.duration}</span>
             </div>
          )}
        </div>
      </div>

      {/* 2. HERO PLAN SECTION */}
      <div className="relative bg-gradient-to-br from-[#18181B] to-[#27272A] border border-[#3F3F46] text-white rounded-[24px] p-7 md:p-9 mb-8 shadow-xl flex flex-col md:flex-row justify-between gap-8 overflow-hidden">
         {/* Decorative Glow */}
         <div className="absolute -right-24 -top-24 w-64 h-64 bg-white opacity-5 blur-[80px] rounded-full pointer-events-none"></div>
         
         {/* Left Side */}
         <div className="md:w-7/12 relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg mb-4">
               <Activity size={13} className="text-[#DCDCDC]" />
               <span className="text-[11px] font-medium tracking-wide text-white uppercase">Your Wellness Plan</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-3 leading-tight text-white">
               {plan.title}
            </h2>
            <p className="text-[#A1A1AA] text-sm leading-relaxed max-w-md mb-6">
               {plan.description}
            </p>
            <p className="text-xs font-medium text-[#A1A1AA] bg-black/20 inline-block px-3 py-1.5 rounded-md border border-white/5">
               Built from: {plan.builtFrom}
            </p>
         </div>

         {/* Right Side */}
         <div className="md:w-5/12 flex flex-col justify-between relative z-10">
            <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
               <div className="flex items-baseline justify-between mb-1.5">
                  <p className="text-sm font-semibold text-white">Day {plan.currentDay} <span className="text-[#A1A1AA] font-normal text-xs">of {plan.duration}</span></p>
                  <p className="text-xl font-bold text-white">{totalPercent}%</p>
               </div>
               <p className="text-[11px] font-medium tracking-wide text-[#A1A1AA] uppercase mb-3">Overall Progress</p>
               
               <div className="w-full h-[5px] bg-[#3F3F46] rounded-full overflow-hidden mb-3">
                  <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${totalPercent}%` }}
                     transition={{ duration: 1, delay: 0.2 }}
                     className="h-full bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                  />
               </div>
               <p className="text-xs text-[#A1A1AA]">{todayTotalCount} activities planned today</p>
            </div>

            <div className="mt-5">
               {plan.status === 'DRAFT' ? (
                  <button onClick={handleActivate} className="w-full bg-white text-[#111111] py-3 rounded-xl text-sm font-semibold hover:bg-[#F5F5F2] transition-colors shadow-sm">
                     Approve & Activate Plan
                  </button>
               ) : (
                  <button className="w-full bg-white text-[#111111] py-3 rounded-xl text-sm font-semibold hover:bg-[#F5F5F2] transition-colors flex items-center justify-center gap-2 shadow-sm">
                     Continue Today's Work <ArrowRight size={15} />
                  </button>
               )}
            </div>
         </div>
      </div>

      {/* 3. PLAN INTRODUCTION */}
      <div className="bg-white rounded-[24px] border border-[#E5E5E5] shadow-sm flex flex-col md:flex-row mb-8 overflow-hidden">
         {/* Left */}
         <div className="md:w-1/2 p-7 md:p-9">
            <div className="flex items-center gap-2.5 mb-4">
               <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><Target size={16}/></div>
               <h3 className="text-xs font-semibold tracking-wider text-[#555555] uppercase">Why This Plan?</h3>
            </div>
            <p className="text-[#333333] text-sm leading-relaxed">
               Your recent wellbeing responses indicate that stress management is currently an important area to work on. This plan focuses on practical daily activities that help you understand your patterns, build useful coping habits and strengthen recovery over time.
            </p>
         </div>
         {/* Right */}
         <div className="md:w-1/2 p-7 md:p-9 border-t md:border-t-0 md:border-l border-[#E5E5E5] bg-[#FAFAFA]">
            <div className="flex items-center gap-2.5 mb-5">
               <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center"><LayoutGrid size={16}/></div>
               <h3 className="text-xs font-semibold tracking-wider text-[#555555] uppercase">Plan at a glance</h3>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium mb-5">
               <span className="bg-white border border-[#E5E5E5] px-3 py-1.5 rounded-lg text-[#111111]">{plan.duration} Days</span>
               <span className="bg-white border border-[#E5E5E5] px-3 py-1.5 rounded-lg text-[#111111]">3 Phases</span>
               <span className="bg-white border border-[#E5E5E5] px-3 py-1.5 rounded-lg text-[#111111]">1–3 Activities / Day</span>
            </div>
            
            <div className="flex flex-col gap-2.5">
               {plan.phases.map((phase, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white border border-[#E5E5E5] px-4 py-2.5 rounded-xl">
                     <span className="text-sm font-semibold text-[#111111]">{phase.name}</span>
                     <span className="text-xs font-medium text-[#666666] bg-[#F5F5F2] px-2.5 py-1 rounded-md">{phase.days}</span>
                  </div>
               ))}
            </div>
         </div>
      </div>

      {plan.status === 'ACTIVE' && (
      <>
         {/* 4. TODAY'S WORK */}
         <div className="bg-white rounded-[24px] border border-[#E5E5E5] shadow-sm mb-8 overflow-hidden">
            
            {/* Header */}
            <div className="px-7 md:px-9 pt-7 pb-5 border-b border-[#E5E5E5] flex justify-between items-center bg-[#FAFAFA]">
               <div>
                  <h3 className="text-lg font-bold text-[#111111] mb-0.5">Today's Work</h3>
                  <p className="text-[#555555] text-sm">Start small. Complete the activities that fit into your day.</p>
               </div>
               <div className="bg-[#111111] text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm shrink-0">
                  Day {plan.currentDay}
               </div>
            </div>

            {/* Timeline List */}
            <div className="p-7 md:p-9">
               <div className="space-y-0">
                  {plan.todayItems.map((item, idx) => (
                     <div key={item.id} className="flex gap-4 md:gap-6 group">
                        
                        {/* Time & Line */}
                        <div className="flex flex-col items-center w-14 md:w-16 shrink-0 relative pt-3">
                           <span className="text-xs font-semibold text-[#444444] bg-[#F5F5F2] border border-[#E5E5E5] px-2.5 py-1 rounded-md z-10 tabular-nums">{item.time}</span>
                           
                           {/* Connecting Line */}
                           {idx !== plan.todayItems.length - 1 && (
                              <div className="absolute top-10 bottom-[-12px] w-[2px] bg-[#EEEEEC] z-0" />
                           )}
                           
                           {/* Status Dot */}
                           {item.completed && (
                              <div className="mt-2.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white z-10" />
                           )}
                        </div>

                        {/* Content Card */}
                        <div className={`flex-1 border p-5 rounded-[16px] ${idx !== plan.todayItems.length - 1 ? 'mb-5' : ''} flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${item.completed ? 'border-emerald-200 bg-emerald-50/50 shadow-sm' : 'border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#DCDCDC]'}`}>
                           <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1.5">
                                 <span className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">{item.period}</span>
                                 <span className="w-1 h-1 bg-[#DCDCDC] rounded-full"></span>
                                 <span className="text-xs font-medium text-[#71717A] flex items-center gap-1"><Clock size={12} /> {item.duration}</span>
                              </div>
                              
                              <h4 className="text-base font-semibold text-[#111111] mb-1">{item.title}</h4>
                              <p className="text-[#555555] text-sm leading-relaxed">
                                 {item.desc}
                              </p>
                           </div>
                           
                           {/* Action Button */}
                           <div className="shrink-0 mt-1 md:mt-0">
                              <button 
                                 onClick={() => handleToggleItem(item.id)}
                                 className={`flex items-center justify-center w-full md:w-auto gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${item.completed ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-white text-[#111111] border border-[#DCDCDC] shadow-sm hover:bg-[#F5F5F2]'}`}
                              >
                                 {item.completed ? <><CheckCircle2 size={15} className="text-emerald-600"/> Completed</> : 'Mark Done'}
                              </button>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </div>

            {/* 5. TODAY'S PROGRESS (Footer of Today's Work Panel) */}
            <div className="bg-[#FAFAFA] border-t border-[#E5E5E5] px-7 md:px-9 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
               <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#555555] uppercase mb-1">Today's Progress</h3>
                  {isTodayComplete ? (
                     <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 size={16} /> Nice work. Today's plan is complete.
                     </div>
                  ) : (
                     <p className="text-sm font-semibold text-[#111111]">{todayCompletedCount} of {todayTotalCount} activities completed</p>
                  )}
               </div>
               
               {!isTodayComplete && (
                  <div className="w-full md:w-1/3">
                     <div className="flex justify-end items-end mb-1.5">
                        <p className="text-xs font-semibold text-[#71717A]">{todayPercent}%</p>
                     </div>
                     <div className="w-full h-2 bg-[#E5E5E5] rounded-full overflow-hidden">
                        <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: `${todayPercent}%` }}
                           className="h-full bg-[#111111] rounded-full"
                        />
                     </div>
                  </div>
               )}
            </div>
         </div>


         {/* 6 & 7. PLAN JOURNEY & UPCOMING */}
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            
            {/* PLAN JOURNEY */}
            <div className="lg:col-span-8 bg-white border border-[#E5E5E5] rounded-[24px] p-7 md:p-8 shadow-sm flex flex-col justify-between">
               <div className="flex items-center gap-2.5 mb-6">
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center"><Map size={16}/></div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#555555] uppercase">Plan Journey</h3>
               </div>
               
               {/* Horizontal Phase Timeline */}
               <div className="grid grid-cols-3 relative mb-7">
                  <div className="absolute top-2 left-[16.66%] right-[16.66%] h-[2px] bg-[#EEEEEC] z-0"></div>
                  
                  {plan.phases.map((phase, idx) => (
                     <div key={idx} className="relative z-10 flex flex-col items-center">
                        <div className={`w-4 h-4 rounded-full border-[3px] mb-2 flex items-center justify-center ${idx === 0 ? 'bg-[#111111] border-[#111111]' : 'bg-white border-[#DCDCDC]'}`}>
                        </div>
                        <p className="text-xs font-semibold text-[#111111]">{phase.name}</p>
                     </div>
                  ))}
               </div>

               <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl p-5 mb-6 flex items-start gap-3.5">
                  <Sparkles size={18} className="text-[#71717A] shrink-0 mt-0.5" />
                  <div>
                     <p className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase mb-1">Current Phase</p>
                     <p className="text-base font-bold text-[#111111] mb-1">Foundation</p>
                     <p className="text-[#555555] text-sm leading-relaxed">
                        Understand your current patterns and build awareness before introducing new routines.
                     </p>
                  </div>
               </div>

               {/* Day Selector */}
               <div>
                  <div className="flex flex-wrap gap-2">
                     {Array.from({length: plan.duration}).map((_, i) => {
                        const dayNum = i + 1;
                        let state = 'future';
                        if (dayNum === plan.currentDay) state = 'current';
                        if (dayNum < plan.currentDay) state = 'past';

                        return (
                           <div key={dayNum} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors border shadow-sm
                              ${state === 'current' ? 'bg-[#111111] text-white border-[#111111]' : ''}
                              ${state === 'past' ? 'bg-[#FAFAFA] text-[#111111] border-[#E5E5E5]' : ''}
                              ${state === 'future' ? 'bg-white text-[#858585] border-[#E5E5E5] opacity-60' : ''}
                           `}>
                              {state === 'past' ? <CheckCircle2 size={13} className="text-[#555]"/> : dayNum}
                           </div>
                        );
                     })}
                  </div>
               </div>
            </div>

            {/* UPCOMING */}
            <div className="lg:col-span-4 bg-white border border-[#E5E5E5] rounded-[24px] p-7 md:p-8 shadow-sm flex flex-col justify-between">
               <div>
                  <div className="flex items-center gap-2.5 mb-6">
                     <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center"><Calendar size={16}/></div>
                     <h3 className="text-xs font-semibold tracking-wider text-[#555555] uppercase">Up Next</h3>
                  </div>
                  
                  <p className="text-lg font-bold text-[#111111] mb-2">Tomorrow</p>
                  <p className="text-[#555555] text-sm leading-relaxed mb-6">
                     Continue with the next step in your Foundation phase.
                  </p>
               </div>
               
               <button className="w-full text-sm font-semibold text-[#111111] flex items-center justify-center gap-2 bg-[#FAFAFA] border border-[#E5E5E5] hover:bg-[#F5F5F2] py-3 rounded-xl transition-colors shadow-sm">
                  View Day {plan.currentDay + 1} <ArrowRight size={15} />
               </button>
            </div>
         </div>


         {/* 8. PLAN COMPLETION */}
         <div className="bg-white border border-[#E5E5E5] rounded-[24px] p-7 md:p-8 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="md:w-1/3">
               <h3 className="text-xs font-semibold tracking-wider text-[#555555] uppercase mb-1">Your Total Progress</h3>
               <p className="text-[#555555] text-sm">
                  {plan.completedActivities} completed of {plan.assignedActivities} assigned activities
               </p>
            </div>
            
            <div className="md:w-2/3 w-full">
               <div className="flex justify-between items-end mb-2">
                  <p className="text-sm font-semibold text-[#111111]">Day {plan.currentDay} of {plan.duration}</p>
                  <p className="text-sm font-semibold text-[#71717A]">{totalPercent}%</p>
               </div>
               
               <div className="w-full h-[6px] bg-[#EEEEEC] rounded-full overflow-hidden">
                  <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${totalPercent}%` }}
                     className="h-full bg-[#111111] rounded-full"
                  />
               </div>
            </div>
         </div>
      </>
      )}

    </motion.div>
  );
};
