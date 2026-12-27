import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { assessmentAPI } from '../../api/endpoints';
import API from '../../api/axios';
import { ArrowRight, CheckCircle2, Sparkles, X, Target, Brain, Flag, ChevronRight } from 'lucide-react';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

const DOMAIN_META = {
  stress: {
    title: 'Stress & Recovery',
    planTitle: 'Stress & Recovery',
    goalLabel: 'Stress Management',
    discoveryFallback: 'Elevated daily stress',
    assessmentCode: 'PSS-10',
    description:
      'Managing everyday stress and feeling overwhelmed is currently your most relevant area of focus.',
    supporting: ['Sleep', 'Focus'],
    bullets: [
      'Stress may be affecting parts of your daily routine.',
      'Sleep and recovery habits could help steady your energy alongside stress management.'
    ]
  },
  anxiety: {
    title: 'Worry & Anxiety',
    planTitle: 'Worry & Anxiety',
    goalLabel: 'Anxiety Support',
    discoveryFallback: 'Frequent worry or overthinking',
    assessmentCode: 'GAD-7',
    description:
      'Managing frequent worry and building calm confidence around everyday situations is currently the most relevant area to focus on.',
    supporting: ['Confidence', 'Focus'],
    bullets: [
      'Recurring worry or tension may be taking extra mental energy during your day.',
      'Grounding routines and structured worry windows can help restore calm.'
    ]
  },
  sleep: {
    title: 'Sleep & Recovery',
    planTitle: 'Sleep & Recovery',
    goalLabel: 'Better Sleep',
    discoveryFallback: 'Inconsistent sleep or fatigue',
    assessmentCode: 'ISI',
    description:
      'Improving sleep consistency and building better evening recovery habits are currently the most useful priorities.',
    supporting: ['Stress Recovery', 'Daily Routine'],
    bullets: [
      'Your responses suggest sleep quality or rest consistency may need extra support.',
      'Steady wind-down habits and daytime light routines can strengthen recovery.'
    ]
  },
  mood: {
    title: 'Mood & Emotional Wellbeing',
    planTitle: 'Mood & Wellbeing',
    goalLabel: 'Mood Support',
    discoveryFallback: 'Low mood or low motivation',
    assessmentCode: 'PHQ-9',
    description:
      'Supporting emotional balance, gentle momentum, and steady daily routines is currently the most relevant area to focus on.',
    supporting: ['Energy', 'Routine'],
    bullets: [
      'Your responses suggest your mood or energy may benefit from gentle daily support.',
      'Small manageable wins and uplifting habits help build steady momentum over time.'
    ]
  },
  general_wellbeing: {
    title: 'General Wellbeing',
    planTitle: 'General Wellbeing',
    goalLabel: 'Daily Balance',
    discoveryFallback: 'Building positive routines',
    assessmentCode: 'WHO-5',
    description:
      'Maintaining your overall wellbeing and strengthening positive daily habits are the most relevant priorities at this stage.',
    supporting: ['Routine', 'Personal Growth'],
    bullets: [
      'Focusing on small consistent habits can keep your wellbeing foundation strong.',
      'Regular check-ins and balanced routines help protect long-term energy.'
    ]
  }
};

const ASSESSMENT_TO_DOMAIN = {
  'PSS-10': 'stress',
  'GAD-7': 'anxiety',
  ISI: 'sleep',
  'PHQ-9': 'mood',
  'WHO-5': 'general_wellbeing'
};

const DOMAIN_CHIP_LABEL = {
  stress: 'Stress Recovery',
  anxiety: 'Calm & Grounding',
  sleep: 'Sleep',
  mood: 'Mood Support',
  general_wellbeing: 'Daily Routine'
};

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [showCompletionPopup, setShowCompletionPopup] = useState(
    () => sessionStorage.getItem('mindwell_seen_completion_popup') !== '1'
  );
  const [showPlanPopup, setShowPlanPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);
  const [personalization, setPersonalization] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [resData, perData] = await Promise.all([
          assessmentAPI.getResults().catch(() => ({ data: { results: [] } })),
          API.get('/personalization/current').catch(() => ({ data: {} }))
        ]);
        setResults(resData.data?.results || []);
        const payload = perData.data || {};
        setPersonalization(
          payload.personalization ||
            (payload.primaryDomain
              ? {
                  primaryDomain: payload.primaryDomain,
                  secondaryDomains: payload.secondaryDomains || []
                }
              : null)
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  // Pick highest-priority assessment result dynamically
  const primaryResult = (() => {
    if (!results.length) return null;
    const sorted = [...results].sort((a, b) => {
      const maxA = a.maxScore || 40;
      const maxB = b.maxScore || 40;
      const ratioA = a.assessmentId === 'WHO-5' ? (maxA - (a.totalScore || 0)) / maxA : (a.totalScore || 0) / maxA;
      const ratioB = b.assessmentId === 'WHO-5' ? (maxB - (b.totalScore || 0)) / maxB : (b.totalScore || 0) / maxB;
      return ratioB - ratioA;
    });
    return sorted[0];
  })();

  const resolvedDomain =
    personalization?.primaryDomain ||
    (primaryResult ? ASSESSMENT_TO_DOMAIN[primaryResult.assessmentId] : null) ||
    'general_wellbeing';

  const focus = DOMAIN_META[resolvedDomain] || DOMAIN_META.general_wellbeing;

  const matchingResult =
    results.find((r) => ASSESSMENT_TO_DOMAIN[r.assessmentId] === resolvedDomain) || primaryResult;

  const supportingAreas =
    personalization?.secondaryDomains?.length > 0
      ? personalization.secondaryDomains.slice(0, 2).map((d) => DOMAIN_CHIP_LABEL[d] || d)
      : focus.supporting;

  const scoreVal = matchingResult?.totalScore ?? 0;
  const maxVal = matchingResult?.maxScore ?? 40;
  const ratio = maxVal > 0 ? Math.min(1, Math.max(0, scoreVal / maxVal)) : 0;
  const severityLabel = matchingResult?.severity || 'Recorded';
  const riskLabel = matchingResult?.riskLevel
    ? matchingResult.riskLevel.charAt(0).toUpperCase() + matchingResult.riskLevel.slice(1)
    : ratio >= 0.65
      ? 'High'
      : ratio >= 0.35
        ? 'Moderate'
        : 'Low';
  const activeBarIndex = riskLabel === 'High' ? 2 : riskLabel === 'Moderate' ? 1 : 0;

  const displayName = user?.preferredName || user?.name?.split(' ')[0] || 'there';
  const userGoalLabel = user?.goals?.length > 0 ? user.goals[0] : focus.goalLabel;
  const screenerCode = matchingResult?.assessmentId || focus.assessmentCode;

  const closeCompletionPopup = () => {
    sessionStorage.setItem('mindwell_seen_completion_popup', '1');
    setShowCompletionPopup(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      {/* 1. WELCOME HEADER */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold mb-4 shadow-sm">
          <CheckCircle2 size={14} className="text-emerald-500" />
          Initial Assessment Complete
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight mb-1.5">
          Good morning, {displayName}
        </h1>
        <p className="text-[#475569] text-sm max-w-2xl leading-relaxed">
          We've processed your responses. Here is your personalized starting point.
        </p>
      </div>

      {/* Subtle divider */}
      <div className="w-full h-px bg-[#DCE7F2] mb-8" />

      {/* SECTION 1: FOCUS & RESULTS */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        {/* Dark Feature Card */}
        <div className="w-full md:w-7/12 bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white p-6 md:p-7 rounded-2xl shadow-lg flex flex-col justify-between relative overflow-hidden border border-[#1E293B]">
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg mb-4">
                <Target size={13} className="text-slate-300" />
                <span className="text-xs font-medium text-white">Primary Focus</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold mb-3 text-white tracking-tight leading-snug">
                {focus.title}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed max-w-md mt-2">
                {focus.description}
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-medium text-slate-400 mb-2.5">Supporting Areas</p>
              <div className="flex items-center gap-2 flex-wrap">
                {supportingAreas.map((area) => (
                  <span key={area} className="bg-white/10 text-white text-xs font-medium px-3 py-1.5 rounded-lg">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Editorial Panel */}
        <div className="w-full md:w-5/12 bg-white border border-[#DCE7F2] p-6 md:p-7 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 bg-[#EAF2FA] rounded-xl flex items-center justify-center mb-4">
              <Brain size={18} className="text-[#1E3A5F]" />
            </div>
            <p className="text-xs font-semibold text-[#475569] uppercase tracking-wider mb-3">
              What Your Results Suggest
            </p>

            <ul className="space-y-3 mb-5">
              {focus.bullets.map((b, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F] mt-2 shrink-0" />
                  <p className="text-[#334155] text-sm leading-relaxed">{b}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3.5 border-t border-[#EAF2FA] flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <Sparkles size={13} /> Personalized Analysis
          </div>
        </div>
      </div>

      {/* SECTION 2: WHY THIS IS YOUR CURRENT FOCUS */}
      <div className="mb-8 bg-white border border-[#DCE7F2] rounded-2xl p-6 md:p-7 shadow-sm">
        <h2 className="text-xs font-semibold tracking-wider text-[#475569] uppercase mb-4">
          Why This Is Your Current Focus
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#F4F8FB] p-4 rounded-xl relative border border-[#DCE7F2]/60">
            <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-5 h-5 bg-white rounded-full border border-[#DCE7F2] z-10">
              <ChevronRight size={11} className="text-[#64748B]" />
            </div>
            <p className="text-xs font-medium text-[#64748B] mb-1">Your Goal</p>
            <p className="text-sm font-bold text-[#0F172A]">{userGoalLabel}</p>
          </div>

          <div className="bg-[#F4F8FB] p-4 rounded-xl relative border border-[#DCE7F2]/60">
            <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-5 h-5 bg-white rounded-full border border-[#DCE7F2] z-10">
              <ChevronRight size={11} className="text-[#64748B]" />
            </div>
            <p className="text-xs font-medium text-[#64748B] mb-1">Your Result</p>
            <p className="text-sm font-bold text-[#0F172A]">{severityLabel}</p>
          </div>

          <div className="bg-[#0F172A] p-4 rounded-xl relative text-white">
            <p className="text-xs font-medium text-slate-400 mb-1">Assessment</p>
            <p className="text-sm font-bold text-white">{screenerCode} Screener</p>
          </div>
        </div>
      </div>

      {/* SECTION 3: YOUR STARTING POINT */}
      <div className="mb-8">
        <h2 className="text-xs font-semibold tracking-wider text-[#475569] uppercase mb-3 ml-1">
          Your Starting Point
        </h2>

        <div className="bg-white border border-[#DCE7F2] rounded-2xl p-6 md:p-7 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4 md:w-1/3">
              <div className="w-11 h-11 bg-[#EAF2FA] rounded-xl flex items-center justify-center shrink-0">
                <Flag size={18} className="text-[#1E3A5F]" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#64748B] mb-0.5">{screenerCode} Score</p>
                <p className="text-2xl font-bold text-[#0F172A]">
                  {scoreVal} <span className="text-sm font-normal text-[#64748B]">/ {maxVal}</span>
                </p>
              </div>
            </div>

            <div className="md:w-1/3">
              <div className="flex justify-between text-xs font-medium text-[#64748B] mb-2">
                <span className={activeBarIndex === 0 ? 'text-[#0F172A] font-semibold' : ''}>Low</span>
                <span className={activeBarIndex === 1 ? 'text-[#0F172A] font-semibold' : ''}>Moderate</span>
                <span className={activeBarIndex === 2 ? 'text-[#0F172A] font-semibold' : ''}>High</span>
              </div>
              <div className="flex h-2 w-full gap-1">
                {[0, 1, 2].map((seg) => (
                  <div
                    key={seg}
                    className={`flex-1 ${seg === 0 ? 'rounded-l-full' : seg === 2 ? 'rounded-r-full' : 'rounded-sm'} ${
                      activeBarIndex === seg ? 'bg-[#0F172A] relative' : 'bg-[#EAF2FA]'
                    }`}
                  >
                    {activeBarIndex === seg && (
                      <div className="absolute -top-[3px] right-1/2 translate-x-1/2 w-1 h-[14px] bg-[#0F172A] rounded-full ring-2 ring-white" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="md:w-1/3 flex flex-col items-start md:items-end border-t md:border-t-0 border-[#EAF2FA] pt-4 md:pt-0">
              <div className="flex items-center gap-2 bg-[#F4F8FB] px-3 py-1.5 rounded-lg mb-1.5">
                <CheckCircle2 size={14} className="text-[#1E3A5F]" />
                <p className="text-xs font-semibold text-[#0F172A]">Baseline Saved</p>
              </div>
              <p className="text-xs text-[#64748B]">Screening result · Not a diagnosis</p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: WHAT HAPPENS NEXT */}
      <div className="bg-[#0F172A] text-white border border-[#1E293B] p-6 md:p-8 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase mb-2">
            What Happens Next
          </h2>
          <p className="font-semibold text-lg md:text-xl max-w-md leading-snug">
            Your {focus.planTitle} Wellness Plan is ready for review.
          </p>
        </div>
        <button
          onClick={() => setShowPlanPopup(true)}
          className="relative z-10 group flex items-center justify-center gap-2 px-6 py-3 bg-white text-[#0F172A] rounded-full font-semibold text-sm hover:bg-[#EAF2FA] transition-all shadow-sm shrink-0"
        >
          Open Wellness Plan
          <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* POPUP 1: Assessment Completion */}
      {showCompletionPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white border border-[#DCE7F2] w-full max-w-[420px] rounded-[28px] p-8 shadow-2xl relative animate-in zoom-in-95 duration-500">
            <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-[14px] flex items-center justify-center mb-5 shadow-sm">
              <CheckCircle2 size={24} />
            </div>

            <h3 className="text-[22px] font-bold text-[#0F172A] mb-2 tracking-tight">Assessment Completed</h3>
            <p className="text-[#475569] text-[13px] font-medium mb-6 leading-relaxed">
              Your wellbeing assessment is finished. We've compiled your responses to create your initial snapshot.
            </p>

            <div className="bg-[#0F172A] text-white rounded-[18px] p-5 mb-6 shadow-sm">
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1.5">
                Your Current Focus
              </p>
              <p className="text-[20px] font-bold mb-2 tracking-tight">{focus.title}</p>
              <p className="text-[10px] font-medium tracking-wide text-slate-400 leading-relaxed">
                This does not mean you have been diagnosed with a mental health condition. Your result is a screening-based starting point.
              </p>
            </div>

            <button
              onClick={closeCompletionPopup}
              className="w-full bg-[#0F172A] text-white py-3.5 rounded-full font-semibold text-[13px] hover:bg-[#1E3A5F] transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              View My Wellbeing Snapshot <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* POPUP 2: Plan Creation */}
      {showPlanPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-[420px] rounded-[28px] p-8 shadow-2xl relative animate-in zoom-in-95 duration-500">
            <button
              onClick={() => setShowPlanPopup(false)}
              className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              <X size={18} />
            </button>

            <div className="w-12 h-12 bg-[#0F172A] text-white rounded-[14px] flex items-center justify-center mb-5 shadow-sm">
              <Sparkles size={20} />
            </div>

            <h3 className="text-[22px] font-bold text-[#0F172A] mb-2 tracking-tight">Your Plan Is Ready</h3>
            <p className="text-[#475569] font-medium mb-6 leading-relaxed text-[13px]">
              We've generated your starting program based on your goals, discovery, and assessment results.
            </p>

            <div className="bg-[#F4F8FB] border border-[#DCE7F2] rounded-[18px] p-5 mb-6">
              <h4 className="text-[16px] font-bold mb-1.5 text-[#0F172A] tracking-tight">
                15-Day {focus.planTitle} Plan
              </h4>
              <p className="text-[#475569] text-[12px] font-medium leading-relaxed">
                A structured sequence designed around small, practical activities tailored to your current focus.
              </p>
            </div>

            <button
              onClick={() => navigate('/app/wellness-plan')}
              className="w-full bg-[#0F172A] text-white py-3.5 rounded-full font-semibold text-[13px] hover:bg-[#1E3A5F] transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              Start My Plan <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
