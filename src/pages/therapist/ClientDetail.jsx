import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { therapistAPI } from '../../api/endpoints';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ArrowLeft, MessageSquare, Video, Activity, Calendar, FileText } from 'lucide-react';

const DEFAULT_MAX = {
  'PSS-10': 40,
  'PHQ-9': 27,
  'GAD-7': 21,
  'ISI': 28
};

export const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const { data } = await therapistAPI.getClientDetail(id);
        setDetail(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return <LoadingSpinner fullPage />;

  if (!detail?.client) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-white border border-[#DCDCDC] rounded-3xl text-center">
        <p className="text-sm font-semibold text-[#181818] mb-3">Client not found.</p>
        <button
          onClick={() => navigate('/therapist/clients')}
          className="px-5 py-2 bg-[#202020] text-white rounded-full text-xs font-semibold"
        >
          Back to My Clients
        </button>
      </div>
    );
  }

  const { client, assessments = [], plans = [], checkIns = [], bookings = [] } = detail;
  const activePlan = plans[0] || null;
  const todayStr = new Date().toISOString().split('T')[0];
  const nextSession = bookings.find(
    (b) => b.dateStr >= todayStr && ['Pending', 'Confirmed'].includes(b.status)
  );

  const metaParts = [];
  if (client.age) metaParts.push(`${client.age} yrs`);
  if (client.gender) metaParts.push(client.gender);
  if (client.preferredName) metaParts.push(`Prefers "${client.preferredName}"`);

  const risk = client.riskStatus || 'low';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/therapist/clients')}
            className="w-10 h-10 flex items-center justify-center bg-white border border-[#DCDCDC] rounded-full text-[#555555] hover:text-[#181818] hover:border-[#202020] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-[#181818]">{client.name}</h1>
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  risk === 'high'
                    ? 'bg-red-50 text-red-700 border border-red-100'
                    : risk === 'moderate'
                    ? 'bg-amber-50 text-amber-700 border border-amber-100'
                    : 'bg-green-50 text-green-700 border border-green-100'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    risk === 'high' ? 'bg-red-500' : risk === 'moderate' ? 'bg-amber-500' : 'bg-green-500'
                  }`}
                />
                {risk} risk
              </div>
            </div>
            {metaParts.length > 0 && (
              <p className="text-[#555555] text-sm mt-1">{metaParts.join(' · ')}</p>
            )}
          </div>
        </div>

        <div className="md:ml-auto flex gap-3">
          <button
            onClick={() => navigate('/therapist/messages')}
            className="px-4 py-2 bg-white border border-[#DCDCDC] text-[#181818] rounded-full font-semibold text-sm hover:bg-[#F6F6F4] transition-colors flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4" /> Message
          </button>
          <button
            onClick={() => navigate('/therapist/sessions')}
            className="px-4 py-2 bg-[#202020] text-white rounded-full font-semibold text-sm hover:bg-[#333333] transition-colors flex items-center gap-2"
          >
            <Video className="w-4 h-4" /> View Sessions
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCDCDC]">
        {['overview', 'assessments', 'treatment plan', 'session notes'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-3 text-xs font-semibold tracking-wider uppercase transition-colors ${
              tab === t
                ? 'border-b-2 border-[#202020] text-[#181818]'
                : 'text-[#858585] border-b-2 border-transparent hover:text-[#555555]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
        <div className="lg:col-span-2 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm">
                <h3 className="text-xs font-semibold tracking-wider text-[#858585] uppercase mb-4">Focus Areas</h3>
                {client.goals?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {client.goals.map((g, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-[#F6F6F4] border border-[#EEEEEC] rounded-lg text-sm text-[#555555] font-medium"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#858585]">No focus areas recorded yet.</p>
                )}
              </div>

              <div className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm">
                <h3 className="text-xs font-semibold tracking-wider text-[#858585] uppercase mb-4">Recent Activity</h3>
                {checkIns.length === 0 && assessments.length === 0 && bookings.length === 0 ? (
                  <p className="text-sm text-[#858585]">No client activity recorded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {checkIns.map((ci) => (
                      <div key={ci._id} className="flex gap-3">
                        <Activity className="w-4 h-4 text-[#858585] mt-1 shrink-0" />
                        <div>
                          <p className="font-medium text-[#181818] text-sm">Daily Check-in</p>
                          <p className="text-xs text-[#858585]">
                            {new Date(ci.createdAt).toLocaleDateString()} · Mood: {ci.scores?.mood ?? '—'}/5, Stress: {ci.scores?.stress ?? '—'}/5
                          </p>
                        </div>
                      </div>
                    ))}
                    {assessments.slice(0, 2).map((a) => (
                      <div key={a._id} className="flex gap-3">
                        <FileText className="w-4 h-4 text-[#858585] mt-1 shrink-0" />
                        <div>
                          <p className="font-medium text-[#181818] text-sm">Completed {a.assessmentId}</p>
                          <p className="text-xs text-[#858585]">
                            Score: {a.totalScore}/{a.maxScore || DEFAULT_MAX[a.assessmentId] || 40} ({a.severity || 'Recorded'})
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'assessments' && (
            <div className="space-y-4">
              {assessments.length === 0 ? (
                <div className="bg-white border border-[#DCDCDC] rounded-3xl p-8 text-sm text-[#858585]">
                  No completed assessments found for this client.
                </div>
              ) : (
                assessments.map((a) => (
                  <div key={a._id} className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-[#181818] text-base">{a.assessmentId}</h4>
                      <p className="text-xs text-[#555555] mt-0.5">
                        Completed {new Date(a.completedAt || a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-[#181818]">
                        {a.totalScore}
                        <span className="text-xs text-[#858585] font-normal">/{a.maxScore || DEFAULT_MAX[a.assessmentId] || 40}</span>
                      </div>
                      <div className="text-xs font-semibold text-[#555555] mt-0.5">{a.severity || 'Recorded'}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'treatment plan' && (
            <div className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm">
              {activePlan ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#181818]">{activePlan.title || 'Wellness Plan'}</h3>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F6F6F4] text-[#444444]">
                      {activePlan.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#555555]">
                    Duration: {activePlan.duration} days · Phases: {activePlan.phases?.length || 0}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#858585]">No wellness plan generated for this client yet.</p>
              )}
            </div>
          )}

          {tab === 'session notes' && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="bg-white border border-[#DCDCDC] rounded-3xl p-8 text-sm text-[#858585]">
                  No sessions booked with this client yet.
                </div>
              ) : (
                bookings.map((b) => (
                  <div key={b._id} className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#181818]">
                        {b.dateStr} · {b.startTime} – {b.endTime}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F6F6F4] text-[#444444]">
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#555555]">{b.sessionType} · {b.duration} mins</p>
                    {b.reason && <p className="text-sm text-[#181818] mt-1">Reason: {b.reason}</p>}
                    {b.notes && <p className="text-xs text-[#555555]">Notes: {b.notes}</p>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-[#EEEEEC] border border-[#DCDCDC] rounded-3xl p-6">
            <h3 className="text-xs font-semibold tracking-wider text-[#858585] uppercase mb-4">Contact Info</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-[#858585] text-xs">Email</p>
                <p className="font-medium text-[#181818]">{client.email || '—'}</p>
              </div>
              {client.phone && (
                <div>
                  <p className="text-[#858585] text-xs">Phone</p>
                  <p className="font-medium text-[#181818]">{client.phone}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#DCDCDC] rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-semibold tracking-wider text-[#858585] uppercase mb-4">Next Session</h3>
            {nextSession ? (
              <div className="flex gap-3">
                <Calendar className="w-5 h-5 text-[#202020] shrink-0" />
                <div>
                  <p className="font-bold text-[#181818] text-sm">
                    {nextSession.dateStr}, {nextSession.startTime}
                  </p>
                  <p className="text-xs text-[#555555] mt-1">
                    {nextSession.duration} Min {nextSession.sessionType} ({nextSession.status})
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#858585]">No upcoming session scheduled.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
