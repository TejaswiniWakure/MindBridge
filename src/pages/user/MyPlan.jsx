import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, CheckCircle2, ArrowRight, Clock, Target, LayoutGrid, Calendar, Activity, Sparkles, Map } from 'lucide-react';
import { motion } from 'framer-motion';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import API from '../../api/axios';

const DOMAIN_TITLES = {
  stress: {
    name: 'Stress & Recovery',
    description: 'A structured program designed to help you build practical strategies for managing stress, overwhelm, and recovery.',
    whyText: 'Your recent wellbeing responses indicate that stress management is currently an important area to work on. This plan focuses on practical daily activities to steady your nervous system and build lasting recovery habits.'
  },
  anxiety: {
    name: 'Worry & Anxiety',
    description: 'A structured program to quiet frequent worry, practice grounding skills, and build everyday confidence.',
    whyText: 'Your recent responses suggest that managing worry and overthinking is currently your highest priority. This plan introduces gentle daily grounding and perspective-shifting exercises.'
  },
  sleep: {
    name: 'Sleep & Recovery',
    description: 'A structured program to restore sleep consistency, create calmer evenings, and support daytime energy.',
    whyText: 'Your recent screening highlights sleep consistency as a key priority right now. This plan pairs circadian morning cues with simple evening wind-down habits.'
  },
  mood: {
    name: 'Mood & Wellbeing',
    description: 'A structured program supporting emotional balance, small manageable wins, and steady daily momentum.',
    whyText: 'Your recent responses point to mood and emotional energy as important areas to nurture. This plan builds gentle, uplifting daily practices without pressure.'
  },
  general_wellbeing: {
    name: 'General Wellbeing',
    description: 'A structured program to strengthen positive daily habits, focus, and balanced routines.',
    whyText: 'Your responses suggest focusing on overall balance and sustainable routines. This plan keeps your foundation strong with practical daily check-ins and resets.'
  }
};

const PHASE_COPY = {
  1: 'Understand your current patterns and build awareness before introducing heavier routines.',
  2: 'Practice repeatable strategies each day to turn insight into reliable habits.',
  3: 'Reinforce what works best for you so these habits stick beyond the program.'
};

const PERIOD_MAP = {
  '09:00': 'MORNING',
  '13:00': 'AFTERNOON',
  '20:00': 'EVENING',
  Morning: 'MORNING',
  Afternoon: 'AFTERNOON',
  Evening: 'EVENING'
};

export const MyPlan = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [planData, setPlanData] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  const fetchPlan = async () => {
    try {
      const { data } = await API.get('/plans/current');
      if (data?.plan) {
        setPlanData(data);
        setSelectedDay((prev) => prev || data.currentDay || 1);
      } else {
        setPlanData(null);
      }
    } catch (err) {
      console.error(err);
      addToast('Could not load your wellness plan.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleActivate = async () => {
    setActivating(true);
    try {
      await API.post('/plans/current/approve');
      addToast('Your wellness plan is now active!', 'success');
      await fetchPlan();
    } catch (err) {
      addToast(err?.response?.data?.message || 'Failed to activate plan.', 'error');
    } finally {
      setActivating(false);
    }
  };

  const handleToggleItem = async (taskId) => {
    if (!taskId || togglingId) return;
    setTogglingId(taskId);
    try {
      const { data } = await API.post(`/plans/current/tasks/${taskId}/toggle`);
      setPlanData((prev) => {
        if (!prev?.plan) return prev;
        const updatedPhases = (prev.plan.phases || []).map((phase) => ({
          ...phase,
          items: (phase.items || []).map((item) =>
            String(item._id) === String(taskId)
              ? { ...item, completed: data.completed, completedAt: data.completed ? new Date().toISOString() : null }
              : item
          )
        }));
        return {
          ...prev,
          totalCompleted: data.totalCompleted,
          totalActivities: data.totalActivities,
          progressPercentage: data.totalActivities > 0 ? Math.round((data.totalCompleted / data.totalActivities) * 100) : 0,
          plan: { ...prev.plan, phases: updatedPhases }
        };
      });
    } catch (err) {
      addToast(err?.response?.data?.message || 'Could not update activity.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const res = await API.get('/plans/current/report', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Mindwell_Wellness_Plan.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Unable to download plan PDF right now.', 'error');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  if (!planData?.plan) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4 font-sans">
        <h1 className="text-2xl font-bold text-[#0F172A]">No Wellness Plan Yet</h1>
        <p className="text-sm text-[#475569]">
          Complete your clinical assessments to generate a personalized 15-day plan tailored to your goals.
        </p>
        <button
          onClick={() => navigate('/app/assessments')}
          className="px-6 py-3 bg-[#0F172A] text-white rounded-xl text-sm font-semibold hover:bg-[#1E3A5F] transition-colors"
        >
          Go to Assessments
        </button>
      </div>
    );
  }

  const plan = planData.plan;
  const domainKey = planData.primaryDomain || plan.primaryDomain || 'general_wellbeing';
  const copy = DOMAIN_TITLES[domainKey] || DOMAIN_TITLES.general_wellbeing;
  const duration = plan.duration || 15;
  const currentDay = planData.currentDay || 1;
  const viewDay = selectedDay || currentDay;

  const allItems = (plan.phases || []).flatMap((p) => p.items || []);
  const viewDayItems = allItems.filter((i) => i.day === viewDay);
  const assignedActivities = allItems.length || planData.totalActivities || 0;
  const completedActivities = allItems.filter((i) => i.completed).length;
  const totalPercent = assignedActivities > 0 ? Math.round((completedActivities / assignedActivities) * 100) : 0;

  const todayCompletedCount = viewDayItems.filter((i) => i.completed).length;
  const todayTotalCount = viewDayItems.length;
  const todayPercent = todayTotalCount > 0 ? Math.round((todayCompletedCount / todayTotalCount) * 100) : 0;
  const isTodayComplete = todayTotalCount > 0 && todayCompletedCount === todayTotalCount;

  const phases = (plan.phases || []).map((p, idx) => ({
    name: p.title?.split('—')[1]?.trim() || p.title || `Phase ${idx + 1}`,
    days: `Days ${p.startDay}–${p.endDay}`,
    startDay: p.startDay,
    endDay: p.endDay,
    index: idx + 1
  }));

  const currentPhaseObj =
    phases.find((p) => viewDay >= p.startDay && viewDay <= p.endDay) || phases[0] || { name: 'Foundation', index: 1 };

  const builtParts = [];
  if (planData.userGoals?.length > 0) builtParts.push(`${planData.userGoals[0]} Goal`);
  builtParts.push('Discovery');
  if (planData.assessmentIds?.length > 0) builtParts.push(planData.assessmentIds.join(' · '));
  const builtFrom = builtParts.join(' · ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-[1000px] mx-auto px-4 md:px-8 pb-32 font-sans pt-6 text-[#0F172A]"
    >
      {/* 1. TOP HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] mb-1">Wellness Plan</h1>
          <p className="text-[#475569] text-sm">Your personalized path based on your wellbeing journey</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleDownloadPdf}
            className="bg-white border border-[#DCE7F2] text-[#0F172A] px-4 py-2 rounded-xl text-xs font-semibold hover:bg-[#EAF2FA] transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Download size={14} /> Download Plan
          </button>

          {plan.status === 'DRAFT' ? (
            <button
              onClick={handleActivate}
              disabled={activating}
              className="bg-[#0F172A] text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-[#1E3A5F] transition-colors shadow-sm disabled:opacity-60"
            >
              {activating ? 'Activating...' : 'Approve & Activate'}
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-white border border-[#DCE7F2] pl-3 pr-1 py-1 rounded-xl shadow-sm">
              <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
                {plan.status === 'COMPLETED' ? 'Complete' : 'Active'}
              </span>
              <span className="bg-[#0F172A] text-white px-3 py-1.5 rounded-lg text-xs font-semibold">
                Day {currentDay} of {duration}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2. HERO PLAN SECTION */}
      <div className="relative bg-gradient-to-br from-[#0F172A] to-[#1E293B] border border-[#1E293B] text-white rounded-[24px] p-7 md:p-9 mb-8 shadow-xl flex flex-col md:flex-row justify-between gap-8 overflow-hidden">
        <div className="md:w-7/12 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg mb-4">
            <Activity size={13} className="text-slate-300" />
            <span className="text-[11px] font-medium tracking-wide text-white uppercase">Your Wellness Plan</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3 leading-tight text-white">
            {duration}-Day {copy.name}
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed max-w-md mb-6">{copy.description}</p>
          <p className="text-xs font-medium text-slate-300 bg-black/20 inline-block px-3 py-1.5 rounded-md border border-white/10">
            Built from: {builtFrom}
          </p>
        </div>

        <div className="md:w-5/12 flex flex-col justify-between relative z-10">
          <div className="bg-black/20 p-5 rounded-2xl border border-white/10">
            <div className="flex items-baseline justify-between mb-1.5">
              <p className="text-sm font-semibold text-white">
                Day {currentDay} <span className="text-slate-400 font-normal text-xs">of {duration}</span>
              </p>
              <p className="text-xl font-bold text-white">{totalPercent}%</p>
            </div>
            <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase mb-3">Overall Progress</p>

            <div className="w-full h-[5px] bg-white/15 rounded-full overflow-hidden mb-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${totalPercent}%` }}
                transition={{ duration: 0.8 }}
                className="h-full bg-white rounded-full"
              />
            </div>
            <p className="text-xs text-slate-300">{todayTotalCount} activities on Day {viewDay}</p>
          </div>

          <div className="mt-5">
            {plan.status === 'DRAFT' ? (
              <button
                onClick={handleActivate}
                disabled={activating}
                className="w-full bg-white text-[#0F172A] py-3 rounded-xl text-sm font-semibold hover:bg-[#EAF2FA] transition-colors shadow-sm disabled:opacity-60"
              >
                {activating ? 'Activating...' : 'Approve & Activate Plan'}
              </button>
            ) : (
              <button
                onClick={() => document.getElementById('todays-work')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full bg-white text-[#0F172A] py-3 rounded-xl text-sm font-semibold hover:bg-[#EAF2FA] transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                Continue Today's Work <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. PLAN INTRODUCTION */}
      <div className="bg-white rounded-[24px] border border-[#DCE7F2] shadow-sm flex flex-col md:flex-row mb-8 overflow-hidden">
        <div className="md:w-1/2 p-7 md:p-9">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#EAF2FA] text-[#1E3A5F] flex items-center justify-center">
              <Target size={16} />
            </div>
            <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase">Why This Plan?</h3>
          </div>
          <p className="text-[#334155] text-sm leading-relaxed">{copy.whyText}</p>
        </div>

        <div className="md:w-1/2 p-7 md:p-9 border-t md:border-t-0 md:border-l border-[#DCE7F2] bg-[#FAFCFF]">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-full bg-[#EAF2FA] text-[#1E3A5F] flex items-center justify-center">
              <LayoutGrid size={16} />
            </div>
            <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase">Plan at a glance</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium mb-5">
            <span className="bg-white border border-[#DCE7F2] px-3 py-1.5 rounded-lg text-[#0F172A]">{duration} Days</span>
            <span className="bg-white border border-[#DCE7F2] px-3 py-1.5 rounded-lg text-[#0F172A]">{phases.length} Phases</span>
            <span className="bg-white border border-[#DCE7F2] px-3 py-1.5 rounded-lg text-[#0F172A]">{assignedActivities} Activities</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {phases.map((phase, idx) => (
              <div key={idx} className="flex items-center justify-between bg-white border border-[#DCE7F2] px-4 py-2.5 rounded-xl">
                <span className="text-sm font-semibold text-[#0F172A]">{phase.name}</span>
                <span className="text-xs font-medium text-[#475569] bg-[#F4F8FB] px-2.5 py-1 rounded-md">{phase.days}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. TODAY'S WORK */}
      <div id="todays-work" className="bg-white rounded-[24px] border border-[#DCE7F2] shadow-sm mb-8 overflow-hidden">
        <div className="px-7 md:px-9 pt-7 pb-5 border-b border-[#DCE7F2] flex justify-between items-center bg-[#FAFCFF]">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A] mb-0.5">
              {viewDay === currentDay ? "Today's Work" : `Day ${viewDay} Activities`}
            </h3>
            <p className="text-[#475569] text-sm">Start small. Complete the activities that fit into your day.</p>
          </div>
          <div className="bg-[#0F172A] text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm shrink-0">
            Day {viewDay}
          </div>
        </div>

        <div className="p-7 md:p-9">
          {viewDayItems.length === 0 ? (
            <p className="text-sm text-[#64748B]">No activities scheduled for Day {viewDay}.</p>
          ) : (
            <div className="space-y-0">
              {viewDayItems.map((item, idx) => {
                const period = PERIOD_MAP[item.time] || 'DAILY';
                return (
                  <div key={item._id || idx} className="flex gap-4 md:gap-6 group">
                    <div className="flex flex-col items-center w-14 md:w-16 shrink-0 relative pt-3">
                      <span className="text-xs font-semibold text-[#334155] bg-[#F4F8FB] border border-[#DCE7F2] px-2.5 py-1 rounded-md z-10 tabular-nums">
                        {item.time}
                      </span>
                      {idx !== viewDayItems.length - 1 && (
                        <div className="absolute top-10 bottom-[-12px] w-[2px] bg-[#EAF2FA] z-0" />
                      )}
                      {item.completed && (
                        <div className="mt-2.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white z-10" />
                      )}
                    </div>

                    <div
                      className={`flex-1 border p-5 rounded-[16px] ${idx !== viewDayItems.length - 1 ? 'mb-5' : ''} flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${
                        item.completed
                          ? 'border-emerald-200 bg-emerald-50/50 shadow-sm'
                          : 'border-[#DCE7F2] bg-[#FAFCFF] hover:border-[#94A3B8]'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">{period}</span>
                          <span className="w-1 h-1 bg-[#CBD5E1] rounded-full" />
                          <span className="text-xs font-medium text-[#64748B] flex items-center gap-1">
                            <Clock size={12} /> {item.duration || '5 min'}
                          </span>
                        </div>
                        <h4 className="text-base font-semibold text-[#0F172A] mb-1">{item.title}</h4>
                        <p className="text-[#475569] text-sm leading-relaxed">{item.purpose}</p>
                      </div>

                      {plan.status !== 'DRAFT' && (
                        <div className="shrink-0 mt-1 md:mt-0">
                          <button
                            onClick={() => handleToggleItem(item._id)}
                            disabled={togglingId === item._id}
                            className={`flex items-center justify-center w-full md:w-auto gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 ${
                              item.completed
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-white text-[#0F172A] border border-[#DCE7F2] shadow-sm hover:bg-[#EAF2FA]'
                            }`}
                          >
                            {item.completed ? (
                              <>
                                <CheckCircle2 size={15} className="text-emerald-600" /> Completed
                              </>
                            ) : (
                              'Mark Done'
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. TODAY'S PROGRESS */}
        <div className="bg-[#FAFCFF] border-t border-[#DCE7F2] px-7 md:px-9 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase mb-1">
              Day {viewDay} Progress
            </h3>
            {isTodayComplete ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 size={16} /> Nice work. All activities for Day {viewDay} are complete.
              </div>
            ) : (
              <p className="text-sm font-semibold text-[#0F172A]">
                {todayCompletedCount} of {todayTotalCount} activities completed
              </p>
            )}
          </div>

          {!isTodayComplete && (
            <div className="w-full md:w-1/3">
              <div className="flex justify-end items-end mb-1.5">
                <p className="text-xs font-semibold text-[#64748B]">{todayPercent}%</p>
              </div>
              <div className="w-full h-2 bg-[#EAF2FA] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${todayPercent}%` }}
                  className="h-full bg-[#0F172A] rounded-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 6 & 7. PLAN JOURNEY & UP NEXT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-8 bg-white border border-[#DCE7F2] rounded-[24px] p-7 md:p-8 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-full bg-[#EAF2FA] text-[#1E3A5F] flex items-center justify-center">
              <Map size={16} />
            </div>
            <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase">Plan Journey</h3>
          </div>

          <div className="grid grid-cols-3 relative mb-7">
            <div className="absolute top-2 left-[16.66%] right-[16.66%] h-[2px] bg-[#EAF2FA] z-0" />
            {phases.slice(0, 3).map((phase, idx) => {
              const isCurrent = currentPhaseObj.index === idx + 1;
              return (
                <div key={idx} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`w-4 h-4 rounded-full border-[3px] mb-2 ${
                      isCurrent ? 'bg-[#0F172A] border-[#0F172A]' : 'bg-white border-[#CBD5E1]'
                    }`}
                  />
                  <p className="text-xs font-semibold text-[#0F172A]">{phase.name}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-[#F4F8FB] border border-[#DCE7F2] rounded-xl p-5 mb-6 flex items-start gap-3.5">
            <Sparkles size={18} className="text-[#1E3A5F] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase mb-1">Current Phase</p>
              <p className="text-base font-bold text-[#0F172A] mb-1">{currentPhaseObj.name}</p>
              <p className="text-[#475569] text-sm leading-relaxed">
                {PHASE_COPY[currentPhaseObj.index] || PHASE_COPY[1]}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: duration }).map((_, i) => {
              const dayNum = i + 1;
              const dayTasks = allItems.filter((it) => it.day === dayNum);
              const allDone = dayTasks.length > 0 && dayTasks.every((it) => it.completed);
              const isSelected = dayNum === viewDay;

              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors border shadow-sm ${
                    isSelected
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : allDone
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-white text-[#475569] border-[#DCE7F2] hover:bg-[#EAF2FA]'
                  }`}
                >
                  {allDone && !isSelected ? <CheckCircle2 size={13} /> : dayNum}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#DCE7F2] rounded-[24px] p-7 md:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-full bg-[#EAF2FA] text-[#1E3A5F] flex items-center justify-center">
                <Calendar size={16} />
              </div>
              <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase">Up Next</h3>
            </div>

            <p className="text-lg font-bold text-[#0F172A] mb-2">
              {viewDay < duration ? `Day ${viewDay + 1}` : 'Reassessment'}
            </p>
            <p className="text-[#475569] text-sm leading-relaxed mb-6">
              {viewDay < duration
                ? `Continue with the next step in your ${currentPhaseObj.name} phase.`
                : 'You reached the final day. Complete a reassessment to compare against your starting point.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => (viewDay < duration ? setSelectedDay(viewDay + 1) : navigate('/app/assessments'))}
            className="w-full text-sm font-semibold text-[#0F172A] flex items-center justify-center gap-2 bg-[#F4F8FB] border border-[#DCE7F2] hover:bg-[#EAF2FA] py-3 rounded-xl transition-colors shadow-sm"
          >
            {viewDay < duration ? `View Day ${viewDay + 1}` : 'Start Reassessment'} <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* 8. TOTAL PROGRESS */}
      <div className="bg-white border border-[#DCE7F2] rounded-[24px] p-7 md:p-8 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="md:w-1/3">
          <h3 className="text-xs font-semibold tracking-wider text-[#475569] uppercase mb-1">Your Total Progress</h3>
          <p className="text-[#475569] text-sm">
            {completedActivities} completed of {assignedActivities} assigned activities
          </p>
        </div>

        <div className="md:w-2/3 w-full">
          <div className="flex justify-between items-end mb-2">
            <p className="text-sm font-semibold text-[#0F172A]">Day {currentDay} of {duration}</p>
            <p className="text-sm font-semibold text-[#64748B]">{totalPercent}%</p>
          </div>
          <div className="w-full h-[6px] bg-[#EAF2FA] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalPercent}%` }}
              className="h-full bg-[#0F172A] rounded-full"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
