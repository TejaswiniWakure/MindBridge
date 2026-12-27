import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { assessmentAPI } from '../../api/endpoints';
import { Sparkles, ArrowRight, RefreshCw, Quote } from 'lucide-react';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const WellbeingSnapshot = () => {
  const [results, setResults] = useState([]);
  const [personalization, setPersonalization] = useState(null);
  const [motivationQuote, setMotivationQuote] = useState(null);
  const [refreshingQuote, setRefreshingQuote] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSnapshot();
  }, []);

  const fetchSnapshot = async () => {
    try {
      const [resData, perData] = await Promise.all([
        assessmentAPI.getResults(),
        API.get('/personalization/current')
      ]);
      setResults(resData.data.results || []);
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
      if (payload.motivationQuote) {
        setMotivationQuote(payload.motivationQuote);
      } else {
        const quoteRes = await API.get('/personalization/quote');
        setMotivationQuote(quoteRes.data?.quote || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuote = async () => {
    if (refreshingQuote) return;
    setRefreshingQuote(true);
    try {
      const domain = motivationQuote?.domain || personalization?.primaryDomain || '';
      const exclude = motivationQuote?.text || '';
      const { data } = await API.get('/personalization/quote', {
        params: { domain, exclude }
      });
      if (data?.quote) setMotivationQuote(data.quote);
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshingQuote(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  const getLabel = (id) => {
    if (id === 'PHQ-9') return 'Depression (PHQ-9)';
    if (id === 'GAD-7') return 'Anxiety (GAD-7)';
    if (id === 'PSS-10') return 'Stress (PSS-10)';
    if (id === 'ISI') return 'Sleep (ISI)';
    if (id === 'WHO-5') return 'Wellbeing (WHO-5)';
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
          <p className="text-slate-500 text-sm max-w-lg mx-auto font-medium">
            Based on your completed assessments, here are your authentic results and generated focus areas.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 h-full">
          {/* Section 1: Raw Authentic Scores */}
          <div className="bg-white rounded-3xl p-6 border border-[#DCE7F2] shadow-sm flex flex-col">
            <h2 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-4">
              Clinical Assessment Results
            </h2>

            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
              {results.length > 0 ? (
                results.map((r, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-1.5 p-4 bg-[#F4F8FB] rounded-xl border border-[#DCE7F2]/60 hover:border-[#94A3B8] transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-[#0F172A]">{getLabel(r.assessmentId)}</span>
                      <span className="font-mono bg-[#0F172A] text-white px-2 py-0.5 rounded text-xs font-bold shadow-sm">
                        {r.totalScore} / {r.maxScore}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs mt-1">
                      <span className="text-slate-500 font-medium">
                        Severity:{' '}
                        <span className="font-bold text-[#0F172A] capitalize">{r.severity || 'Unknown'}</span>
                      </span>
                      <span className="text-slate-500 font-medium">
                        Risk Level:{' '}
                        <span
                          className={`font-bold capitalize ${
                            r.riskLevel === 'high' ? 'text-red-600' : 'text-[#0F172A]'
                          }`}
                        >
                          {r.riskLevel || 'Low'}
                        </span>
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 italic text-sm">No assessment data found.</p>
              )}
            </div>
          </div>

          {/* Section 2: Personalized Focus & Concern-Based Motivation */}
          <div className="bg-[#0F172A] text-white rounded-3xl p-6 shadow-sm border border-[#0F172A] flex flex-col justify-between min-h-[320px]">
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-slate-400 font-medium tracking-wider uppercase text-[10px]">
                  <Sparkles size={12} /> Personalized Focus & Motivation
                </div>
                {motivationQuote?.label && (
                  <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/10">
                    {motivationQuote.label}
                  </span>
                )}
              </div>

              {personalization && (
                <div>
                  <div className="text-slate-400 text-[10px] mb-0.5 font-medium tracking-wider uppercase">
                    Primary Focus Area
                  </div>
                  <div className="text-lg font-semibold text-white tracking-tight">
                    {domainFormat(personalization.primaryDomain)}
                  </div>

                  {personalization.secondaryDomains?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {personalization.secondaryDomains.map((d) => (
                        <span
                          key={d}
                          className="bg-white/10 px-2.5 py-0.5 rounded-md text-[10.5px] font-normal border border-white/10 text-slate-200"
                        >
                          {domainFormat(d)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Motivational Quote Card */}
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 space-y-2.5">
                <Quote size={14} className="text-slate-400" />
                <p className="text-[13.5px] md:text-[14px] font-normal italic text-slate-100 leading-relaxed tracking-[0.01em]">
                  “{motivationQuote?.text ||
                    'You took a meaningful step by checking in on yourself today. Progress starts with one small, gentle habit.'}”
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-[10px] text-slate-400 font-normal">
                    Tailored to your current focus
                  </span>
                  <button
                    type="button"
                    onClick={handleNextQuote}
                    disabled={refreshingQuote}
                    className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-slate-200 hover:text-white transition-colors disabled:opacity-50"
                  >
                    <RefreshCw size={11} className={refreshingQuote ? 'animate-spin' : ''} />
                    Another quote
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/app/dashboard')}
              className="w-full mt-5 bg-white text-[#0F172A] hover:bg-slate-100 rounded-xl py-2.5 text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              Continue to Dashboard <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
