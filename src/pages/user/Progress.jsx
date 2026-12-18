import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { progressAPI, planAPI, assessmentAPI, onboardingAPI } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Target, FileText, Download, CheckCircle2, Lightbulb, Map, TrendingUp } from 'lucide-react';

const DEFAULT_MAX_SCORES = {
  'PSS-10': 40,
  'PHQ-9': 27,
  'GAD-7': 21,
  'ISI': 28
};

const ASSESSMENT_LABELS = {
  'PSS-10': 'Stress (PSS-10)',
  'PHQ-9': 'Mood (PHQ-9)',
  'GAD-7': 'Anxiety (GAD-7)',
  'ISI': 'Sleep (ISI)'
};

const formatDate = (dateValue) => {
  if (!dateValue) return 'Pending';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return 'Pending';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const Progress = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProgressData();
  }, [user]);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [summaryRes, planRes, checkInsRes, assessmentsRes, profileRes] = await Promise.allSettled([
        progressAPI.getSummary(),
        planAPI.getCurrent(),
        API.get('/check-ins'),
        assessmentAPI.getResults(),
        onboardingAPI.getProfile()
      ]);

      const summary = summaryRes.status === 'fulfilled' ? summaryRes.value.data : {};
      const planPayload = planRes.status === 'fulfilled' ? planRes.value.data : {};
      const checkIns = checkInsRes.status === 'fulfilled' ? (checkInsRes.value.data?.checkIns || []) : [];
      const assessmentResults = assessmentsRes.status === 'fulfilled' ? (assessmentsRes.value.data?.results || []) : [];
      const profile = profileRes.status === 'fulfilled' ? (profileRes.value.data?.user || profileRes.value.data || {}) : {};

      const plan = planPayload.plan || null;
      const hasPlan = Boolean(plan && (plan.status === 'ACTIVE' || plan.status === 'COMPLETED' || summary.hasPlan));

      const day = hasPlan ? (planPayload.currentDay || 1) : 0;
      const duration = plan?.duration || summary.planDuration || 15;
      const assignedActivities = planPayload.totalActivities ?? summary.totalActivities ?? 0;
      const completedActivities = planPayload.totalCompleted ?? summary.completedActivities ?? 0;
      const timeProgress = hasPlan && duration > 0 ? Math.min(100, Math.round((day / duration) * 100)) : 0;
      const activityCompletion = planPayload.progressPercentage ?? summary.overallProgress ?? 0;

      // Personal baseline: compare last 7 days vs previous 7 days from dailyCompletion
      const daily = Array.isArray(summary.dailyCompletion) ? summary.dailyCompletion : [];
      const avgPercent = (arr) =>
        arr.length > 0 ? Math.round(arr.reduce((sum, item) => sum + (item.percent || 0), 0) / arr.length) : 0;

      const current7Slice = daily.slice(-7);
      const previous7Slice = daily.length > 7 ? daily.slice(-14, -7) : [];
      const current7 = avgPercent(current7Slice);
      const previous7 = avgPercent(previous7Slice);
      const change = current7 - previous7;

      // Real insights derived from completed plan items, check-ins, and assessments
      const allItems = plan?.phases ? plan.phases.flatMap((p) => p.items || []) : [];
      const completedItems = allItems.filter((i) => i.completed);
      const insights = [];

      if (completedItems.length > 0) {
        const typeCounts = completedItems.reduce((acc, item) => {
          const key = item.type || 'Activity';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});
        const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
        if (topType) {
          insights.push({
            id: 'top-type',
            text: `Your most frequently completed activity format is ${topType.toLowerCase()}.`
          });
        }
        insights.push({
          id: 'completion-rate',
          text: `You have completed ${completedActivities} of ${assignedActivities} assigned plan activities (${activityCompletion}%).`
        });
      }

      if (checkIns.length > 0) {
        const avgMood = (
          checkIns.reduce((sum, c) => sum + (c.scores?.mood || 0), 0) / checkIns.length
        ).toFixed(1);
        const avgStress = (
          checkIns.reduce((sum, c) => sum + (c.scores?.stress || 0), 0) / checkIns.length
        ).toFixed(1);
        insights.push({
          id: 'checkin-avg',
          text: `Across ${checkIns.length} check-in${checkIns.length === 1 ? '' : 's'}, your average mood is ${avgMood}/5 and average stress is ${avgStress}/5.`
        });
      }

      // Phase / Goal progress from real plan phases
      const goalProgress = (summary.phases || []).map((phase) => ({
        goal: `${phase.title} (Days ${phase.startDay}–${phase.endDay})`,
        progress: phase.percent ?? 0
      }));

      // Real check-in history for chart
      const checkInHistory = checkIns.map((c) => ({
        date: new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        stress: c.scores?.stress ?? 0,
        mood: c.scores?.mood ?? 0,
        sleep: c.scores?.sleep ?? 0
      }));

      // Real assessment history
      const assessments = assessmentResults.map((r) => ({
        id: r.assessmentId,
        name: ASSESSMENT_LABELS[r.assessmentId] || r.assessmentId,
        score: r.totalScore ?? 0,
        max: r.maxScore || DEFAULT_MAX_SCORES[r.assessmentId] || 40,
        severity: r.severity || 'Recorded',
        completedAt: r.completedAt || r.createdAt
      }));

      // Real journey timeline
      const earliestAssessmentDate = assessmentResults.length > 0
        ? assessmentResults.reduce((min, r) => {
            const t = new Date(r.completedAt || r.createdAt);
            return !min || t < min ? t : min;
          }, null)
        : null;

      const planStartDate = plan?.startDate || plan?.approvedAt || (hasPlan ? plan?.createdAt : null);
      const timeline = [
        {
          title: 'Account created',
          achieved: true,
          date: formatDate(profile?.createdAt || user?.createdAt)
        },
        {
          title: 'Baseline established',
          achieved: Boolean(earliestAssessmentDate || user?.assessmentCompleted),
          date: earliestAssessmentDate ? formatDate(earliestAssessmentDate) : (user?.assessmentCompleted ? 'Completed' : 'Pending')
        },
        {
          title: 'Plan started',
          achieved: hasPlan,
          date: hasPlan ? formatDate(planStartDate) : (plan?.status === 'DRAFT' ? 'Draft ready to activate' : 'Pending')
        },
        {
          title: '7-day milestone',
          achieved: hasPlan && day >= 7,
          date: hasPlan && day >= 7 ? `Reached (Day ${day})` : (hasPlan ? `${Math.max(0, 7 - day)} days remaining` : 'Pending')
        },
        {
          title: 'Current plan',
          achieved: hasPlan,
          date: plan?.status === 'COMPLETED' ? 'Completed' : (hasPlan ? `In Progress (Day ${day} of ${duration})` : 'Not started')
        },
        {
          title: 'Reassessment',
          achieved: plan?.status === 'COMPLETED',
          date: plan?.status === 'COMPLETED' ? formatDate(plan.completedAt) : 'Pending completion'
        }
      ];

      setData({
        hasPlan,
        planStatus: plan?.status || null,
        overview: {
          day,
          duration,
          assignedActivities,
          completedActivities,
          timeProgress,
          activityCompletion
        },
        baseline: {
          previous7,
          current7,
          change,
          hasPreviousWindow: previous7Slice.length > 0
        },
        insights,
        goalProgress,
        checkInHistory,
        assessments,
        timeline
      });
    } catch (err) {
      console.error('Failed to load progress data:', err);
      setError('Unable to load your progress data right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async () => {
    try {
      const response = await API.get('/plans/current/report', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Mindwell-Progress-Report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Report download failed:', err);
      alert('No active wellness plan report is available to download yet.');
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  if (error || !data) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-12 pb-24">
        <div className="bg-white border border-[#DCDCDC] rounded-[24px] p-8 text-center">
          <p className="text-sm font-semibold text-[#181818] mb-3">{error || 'No progress data available.'}</p>
          <button onClick={fetchProgressData} className="bg-[#181818] text-white px-5 py-2.5 rounded-full text-xs font-semibold">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-8 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 border-b border-[#EEEEEC] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#181818] tracking-tight mb-1">Your Progress</h1>
          <p className="text-[#555555] text-sm">The complete measurable journey of your wellbeing program.</p>
        </div>
        <button onClick={handleDownloadReport} className="bg-white border border-[#DCDCDC] text-[#181818] px-5 py-2.5 rounded-full text-xs font-semibold hover:bg-[#F5F5F2] transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0">
           <Download size={15} /> Download Progress Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         
         {/* LEFT COLUMN (8 cols): Analytics, Charts, Insights */}
         <div className="lg:col-span-8 space-y-12">
            
            {/* 1. OVERVIEW & BASELINE */}
            <section>
               <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-6 flex items-center gap-2">
                 <Activity size={16} /> Engagement & Baseline
               </h3>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Overview Stats */}
                  <div className="bg-[#202020] text-white p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                     <div>
                        <p className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-4">Current Program</p>
                        <h4 className="text-2xl font-bold mb-8">
                          {data.hasPlan ? `Day ${data.overview.day} / ${data.overview.duration}` : 'No Active Plan'}
                        </h4>
                     </div>
                     <div className="space-y-6">
                        <div>
                           <div className="flex justify-between text-sm font-bold mb-2">
                              <span>Time Progress</span>
                              <span>{data.overview.timeProgress}%</span>
                           </div>
                           <div className="w-full bg-[#333333] h-1.5 rounded-full overflow-hidden">
                              <div className="bg-[#858585] h-full" style={{ width: `${data.overview.timeProgress}%` }}></div>
                           </div>
                        </div>
                        <div>
                           <div className="flex justify-between text-sm font-bold mb-2">
                              <span>Activity Completion</span>
                              <span className="text-emerald-400">{data.overview.activityCompletion}%</span>
                           </div>
                           <p className="text-xs font-medium text-[#858585] mb-2">{data.overview.completedActivities} / {data.overview.assignedActivities} assigned activities</p>
                           <div className="w-full bg-[#333333] h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-400 h-full" style={{ width: `${data.overview.activityCompletion}%` }}></div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Personal Baseline */}
                  <div className="bg-white border border-[#DCDCDC] p-8 rounded-[32px] shadow-sm flex flex-col justify-between">
                     <p className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-4">Your Personal Baseline</p>
                     <p className="text-sm font-medium text-[#555555] mb-6">
                        Comparing your current 7-day activity consistency strictly against your own historical baseline.
                     </p>
                     
                     <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-[#F5F5F2] p-4 rounded-2xl">
                           <p className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-1">Previous 7-Day</p>
                           <p className="text-2xl font-bold text-[#181818]">
                             {data.baseline.hasPreviousWindow ? `${data.baseline.previous7}%` : '—'}
                           </p>
                        </div>
                        <div className="bg-[#181818] p-4 rounded-2xl text-white">
                           <p className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-1">Current 7-Day</p>
                           <p className="text-2xl font-bold text-white">{data.baseline.current7}%</p>
                        </div>
                     </div>
                     
                     <div className={`flex items-center gap-2 p-3 rounded-xl ${data.baseline.change >= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-amber-700 bg-amber-50'}`}>
                        <TrendingUp size={18} />
                        <span className="text-sm font-bold">
                          {data.baseline.hasPreviousWindow
                            ? `Change: ${data.baseline.change >= 0 ? '+' : ''}${data.baseline.change} percentage points`
                            : `Current window average: ${data.baseline.current7}%`}
                        </span>
                     </div>
                  </div>
               </div>
            </section>

            {/* 2. PERSONAL INSIGHTS */}
            <section>
               <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-6 flex items-center gap-2">
                 <Lightbulb size={16} /> Personal Insights
               </h3>
               <div className="bg-white border border-[#DCDCDC] rounded-[32px] p-8 shadow-sm">
                  <p className="text-sm font-medium text-[#555555] mb-6">Patterns identified in your own tracking data.</p>
                  {data.insights.length > 0 ? (
                    <div className="space-y-4">
                       {data.insights.map(insight => (
                          <div key={insight.id} className="flex gap-4 items-start p-4 bg-[#F5F5F2] rounded-2xl">
                             <div className="bg-white p-2 rounded-full shadow-sm shrink-0 mt-0.5 text-[#181818]">
                                <Target size={16} />
                             </div>
                             <p className="text-[#181818] font-bold text-sm leading-relaxed">{insight.text}</p>
                          </div>
                       ))}
                    </div>
                  ) : (
                    <div className="p-6 bg-[#F5F5F2] rounded-2xl text-sm text-[#555555]">
                      Complete plan activities and daily check-ins to surface patterns from your real tracking data.
                    </div>
                  )}
               </div>
            </section>

            {/* 3. CHARTS */}
            <section>
               <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-6 flex items-center gap-2">
                 <TrendingUp size={16} /> Trends & Goals
               </h3>
               
               <div className="grid grid-cols-1 gap-6">
                  {/* Phase / Goal Progress */}
                  <div className="bg-white border border-[#DCDCDC] p-8 rounded-[32px] shadow-sm">
                     <p className="text-sm font-bold text-[#181818] mb-6">Program Phase Progress</p>
                     {data.goalProgress.length > 0 ? (
                       <div className="space-y-6">
                          {data.goalProgress.map((g, i) => (
                             <div key={i}>
                                <div className="flex justify-between text-sm font-bold mb-2 text-[#555555]">
                                   <span>{g.goal}</span>
                                   <span className="text-[#181818]">{g.progress}%</span>
                                </div>
                                <div className="w-full bg-[#F5F5F2] h-2 rounded-full overflow-hidden">
                                   <div className="bg-[#181818] h-full" style={{ width: `${g.progress}%` }}></div>
                                </div>
                             </div>
                          ))}
                       </div>
                     ) : (
                       <p className="text-sm text-[#555555]">Activate your Wellness Plan to track progress across phases.</p>
                     )}
                  </div>

                  {/* Check-in Patterns */}
                  <div className="bg-white border border-[#DCDCDC] p-8 rounded-[32px] shadow-sm">
                     <p className="text-sm font-bold text-[#181818] mb-6">Check-in Patterns</p>
                     {data.checkInHistory.length > 0 ? (
                       <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                             <LineChart data={data.checkInHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEEEEC" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#858585' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#858585' }} domain={[1, 5]} ticks={[1,2,3,4,5]} />
                                <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid #DCDCDC', boxShadow: 'none', fontSize: '12px', fontWeight: 'bold' }} />
                                <Line type="monotone" dataKey="stress" name="Stress" stroke="#181818" strokeWidth={3} dot={{ r: 4, fill: '#181818' }} />
                                <Line type="monotone" dataKey="mood" name="Mood" stroke="#858585" strokeWidth={2} dot={{ r: 2, fill: '#858585' }} />
                             </LineChart>
                          </ResponsiveContainer>
                       </div>
                     ) : (
                       <div className="p-6 bg-[#F5F5F2] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                         <p className="text-sm text-[#555555]">No check-ins logged yet. Record a check-in to see your stress and mood trends.</p>
                         <button onClick={() => navigate('/app/tracking')} className="bg-[#181818] text-white px-4 py-2 rounded-xl text-xs font-semibold shrink-0">
                           Log Check-in
                         </button>
                       </div>
                     )}
                  </div>
               </div>
            </section>
         </div>


         {/* RIGHT COLUMN (4 cols): Journey Timeline & Assessments */}
         <div className="lg:col-span-4 space-y-12">
            
            {/* 4. JOURNEY TIMELINE */}
            <section>
               <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-6 flex items-center gap-2">
                 <Map size={16} /> Journey Timeline
               </h3>
               <div className="bg-white border border-[#DCDCDC] p-8 rounded-[32px] shadow-sm">
                  <div className="relative border-l-2 border-[#EEEEEC] ml-3 space-y-8">
                     {data.timeline.map((item, idx) => (
                        <div key={idx} className={`relative pl-8 ${item.achieved ? 'opacity-100' : 'opacity-40 grayscale'}`}>
                           <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full flex items-center justify-center ${item.achieved ? 'bg-[#181818] ring-4 ring-white' : 'bg-[#EEEEEC] border-2 border-[#DCDCDC]'}`}>
                              {item.achieved && <CheckCircle2 className="w-3 h-3 text-white" />}
                           </div>
                           
                           <div>
                              <h4 className="text-sm font-bold text-[#181818] mb-1">{item.title}</h4>
                              <span className="text-[10px] font-bold text-[#858585] uppercase tracking-widest block">
                                 {item.date}
                              </span>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </section>

            {/* 5. ASSESSMENT HISTORY */}
            <section>
               <h3 className="text-xs font-bold tracking-widest text-[#858585] uppercase mb-6 flex items-center gap-2">
                 <FileText size={16} /> Assessment History
               </h3>
               {data.assessments.length > 0 ? (
                 <div className="space-y-4">
                    {data.assessments.map((ass, i) => (
                       <div key={i} className="bg-white border border-[#DCDCDC] p-6 rounded-3xl shadow-sm">
                          <div className="flex justify-between items-start mb-4">
                             <h4 className="font-bold text-[#181818] text-sm">{ass.name}</h4>
                             <span className="text-[10px] font-bold bg-[#F5F5F2] px-2 py-1 rounded uppercase tracking-widest text-[#858585]">
                                {ass.severity}
                             </span>
                          </div>
                          
                          <div className="flex items-center gap-6">
                             <div>
                                <p className="text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-1">Latest Score</p>
                                <p className="text-lg font-bold text-[#181818]">{ass.score} <span className="text-xs font-normal text-[#858585]">/ {ass.max}</span></p>
                             </div>
                             <div className="h-8 w-px bg-[#EEEEEC]"></div>
                             <div>
                                <p className="text-[10px] font-bold text-[#858585] uppercase tracking-widest mb-1">Completed</p>
                                <p className="text-sm font-semibold text-[#555555]">{formatDate(ass.completedAt)}</p>
                             </div>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-[#EEEEEC] text-xs font-medium text-[#555555]">
                             <p className="text-[10px] text-[#858585]">Screening result · Not a medical diagnosis.</p>
                          </div>
                       </div>
                    ))}
                 </div>
               ) : (
                 <div className="bg-white border border-[#DCDCDC] p-6 rounded-3xl shadow-sm text-sm text-[#555555]">
                   No completed assessments recorded yet.
                 </div>
               )}
            </section>

         </div>
      </div>

    </div>
  );
};
