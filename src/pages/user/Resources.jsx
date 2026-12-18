import React, { useState, useEffect } from 'react';
import { assessmentAPI } from '../../api/endpoints';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useToast } from '../../components/ui/Toast';
import {
  PlayCircle,
  Headphones,
  BookOpen,
  PenTool,
  Bookmark,
  ThumbsUp,
  ThumbsDown,
  X,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

const RESOURCE_LIST = [
  // Stress & Recovery (PSS-10)
  {
    _id: 'v1',
    title: 'Box Breathing Relaxation Exercise',
    desc: 'A beginner-paced 4-4-4-4 breathing session to lower stress and settle an overactive nervous system.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Stress & Recovery',
    recommended: true,
    youtubeId: 'FDikCuovqxk',
    youtubeUrl: 'https://www.youtube.com/watch?v=FDikCuovqxk'
  },
  {
    _id: 'v2',
    title: 'Guided Breathwork for Stress & Focus',
    desc: 'A 10-minute three-part breathing practice designed to release tension and restore calm focus.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Stress & Recovery',
    recommended: true,
    youtubeId: 'a4bQBXj0a0Y',
    youtubeUrl: 'https://www.youtube.com/watch?v=a4bQBXj0a0Y'
  },
  {
    _id: 'v3',
    title: 'Understanding Stress & Burnout in Your Nervous System',
    desc: 'Learn how chronic stress affects fight-or-flight and shutdown states, and how to gently regulate.',
    type: 'VIDEO',
    duration: '12 min',
    category: 'Stress & Recovery',
    recommended: true,
    youtubeId: 'U9ml2mmfMfM',
    youtubeUrl: 'https://www.youtube.com/watch?v=U9ml2mmfMfM'
  },
  {
    _id: 'v4',
    title: 'Emotion, Stress, and Health',
    desc: 'Understand the psychology of everyday stressors and how emotional regulation supports physical health.',
    type: 'VIDEO',
    duration: '11 min',
    category: 'Stress & Recovery',
    recommended: true,
    youtubeId: '4KbSRXP0wik',
    youtubeUrl: 'https://www.youtube.com/watch?v=4KbSRXP0wik'
  },
  {
    _id: 'v5',
    title: '5-Minute Mental Reset Meditation',
    desc: 'A quick guided mindfulness reset to clear mental clutter and step back from stressful moments.',
    type: 'VIDEO',
    duration: '5 min',
    category: 'Stress & Recovery',
    recommended: true,
    youtubeId: 'ztTexqGQ0VI',
    youtubeUrl: 'https://www.youtube.com/watch?v=ztTexqGQ0VI'
  },
  {
    _id: 'a1',
    title: 'Guided Stretching & Deep Breathing',
    desc: 'A short guided stretching and deep breathing audio exercise to release physical tension and feel refreshed.',
    type: 'AUDIO',
    duration: '1 min',
    category: 'Stress & Recovery',
    recommended: true,
    audioUrl: '/audio/stretching-breathing.mp3'
  },

  // Anxiety & Worry (GAD-7)
  {
    _id: 'v6',
    title: 'Relieving Rumination & Overthinking',
    desc: 'A 10-minute therapist-led meditation to detach from repetitive thoughts and ease anxious spirals.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Anxiety & Worry',
    recommended: true,
    youtubeId: '4vpQNYthrIc',
    youtubeUrl: 'https://www.youtube.com/watch?v=4vpQNYthrIc'
  },
  {
    _id: 'v7',
    title: 'Scheduled Worry: Managing Chronic Anxiety',
    desc: 'Practice setting aside a dedicated worry window so anxious thoughts stop interrupting your entire day.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Anxiety & Worry',
    recommended: true,
    youtubeId: 'yqR77sa4EVE',
    youtubeUrl: 'https://www.youtube.com/watch?v=yqR77sa4EVE'
  },
  {
    _id: 'v8',
    title: 'The Calm-Down Method for Anxiety Attacks',
    desc: 'Practical grounding, slow breathing, and sensory steps to help steady your body during high anxiety.',
    type: 'VIDEO',
    duration: '8 min',
    category: 'Anxiety & Worry',
    recommended: true,
    youtubeId: 'WGG7MGgptxE',
    youtubeUrl: 'https://www.youtube.com/watch?v=WGG7MGgptxE'
  },
  {
    _id: 'v9',
    title: 'Gentle Grounding & Calm for Panic Relief',
    desc: 'Soft spoken guidance and sensory grounding cues to help you slow down during moments of overwhelm.',
    type: 'VIDEO',
    duration: '15 min',
    category: 'Anxiety & Worry',
    recommended: true,
    youtubeId: 'CM_ZDGorTn8',
    youtubeUrl: 'https://www.youtube.com/watch?v=CM_ZDGorTn8'
  },
  {
    _id: 'v10',
    title: 'Morning Anxiety Relief: Raag Bhairavi Bansuri',
    desc: 'Soothing Indian flute music inspired by Raag Bhairavi to quiet morning overthinking and ground your mind.',
    type: 'VIDEO',
    duration: '15 min',
    category: 'Anxiety & Worry',
    recommended: true,
    youtubeId: 'lu7aCZaRHMM',
    youtubeUrl: 'https://www.youtube.com/watch?v=lu7aCZaRHMM'
  },
  {
    _id: 'a3',
    title: 'Guided Mindful Breathing Meditation',
    desc: 'A gentle spoken mindfulness practice helping you anchor attention to your immediate breathing experience.',
    type: 'AUDIO',
    duration: '4 min',
    category: 'Anxiety & Worry',
    recommended: true,
    audioUrl: '/audio/mindful-breathing.mp3'
  },

  // Sleep (ISI)
  {
    _id: 'v11',
    title: '4-7-8 Calm Breathing for Deep Relaxation',
    desc: 'A 10-minute rhythmic breathing session (4s inhale, 7s hold, 8s exhale) to slow your heart rate before sleep.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Sleep',
    recommended: true,
    youtubeId: 'LiUnFJ8P4gM',
    youtubeUrl: 'https://www.youtube.com/watch?v=LiUnFJ8P4gM'
  },
  {
    _id: 'v12',
    title: '10-Minute Meditation Before You Sleep',
    desc: 'A quiet evening meditation to let go of the day’s mental tension and prepare your body for rest.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Sleep',
    recommended: true,
    youtubeId: 'ZgPHetPG4MY',
    youtubeUrl: 'https://www.youtube.com/watch?v=ZgPHetPG4MY'
  },
  {
    _id: 'v13',
    title: '10-Minute Guided Sleep Meditation',
    desc: 'Gentle breath awareness and body relaxation to ease restlessness at bedtime.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Sleep',
    recommended: true,
    youtubeId: 'LWGSwfchz_A',
    youtubeUrl: 'https://www.youtube.com/watch?v=LWGSwfchz_A'
  },
  {
    _id: 'a2',
    title: 'Nature Stream & Forest Birds Soundscape',
    desc: 'Soothing natural waterfall, flowing river stream, and gentle forest bird sounds for rest and nervous system calm.',
    type: 'AUDIO',
    duration: '4 min',
    category: 'Sleep',
    recommended: true,
    audioUrl: '/audio/nature-stream.mp3'
  },
  {
    _id: 't1',
    title: 'Sleep Environment Audit',
    desc: 'A quick checklist to optimize your physical space, lighting, and wind-down habits for deeper rest.',
    type: 'ACTIVITY',
    duration: '5 min',
    category: 'Sleep',
    recommended: true,
    steps: [
      'Dim overhead lights 45 minutes before bed.',
      'Keep your bedroom cool and quiet.',
      'Place your phone out of arm’s reach while sleeping.',
      'Write down tomorrow’s top priority so your mind can let go.'
    ]
  },

  // Mood & Emotional Wellbeing (PHQ-9)
  {
    _id: 'v14',
    title: 'Positive Affirmations for Peace and Calm',
    desc: 'Warm, grounding affirmations to soften self-criticism and encourage steady emotional balance.',
    type: 'VIDEO',
    duration: '10 min',
    category: 'Mood & Emotional Wellbeing',
    recommended: true,
    youtubeId: 'oS6KlpzDNS0',
    youtubeUrl: 'https://www.youtube.com/watch?v=oS6KlpzDNS0'
  },
  {
    _id: 'a4',
    title: 'Calm Orchestral Strings Instrumental',
    desc: 'Warm, slow-paced orchestral string music to settle racing thoughts and support emotional grounding.',
    type: 'AUDIO',
    duration: '1 min',
    category: 'Mood & Emotional Wellbeing',
    recommended: true,
    audioUrl: '/audio/calm-strings.mp3'
  },
  {
    _id: 't2',
    title: 'Mood & Gratitude Check-In Guide',
    desc: 'A short reflection worksheet to notice emotional patterns and anchor three steady moments from your day.',
    type: 'WORKSHEET',
    duration: '8 min',
    category: 'Mood & Emotional Wellbeing',
    recommended: true,
    steps: [
      'Name the strongest emotion you felt today without judging it.',
      'Identify what triggered or shifted that mood.',
      'Note one small thing you appreciated or handled well today.'
    ]
  }
];

const ASSESSMENT_CATEGORY_MAP = {
  'PSS-10': 'Stress & Recovery',
  'GAD-7': 'Anxiety & Worry',
  'ISI': 'Sleep',
  'PHQ-9': 'Mood & Emotional Wellbeing'
};

export const Resources = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [recommendedCategories, setRecommendedCategories] = useState([]);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [activeResource, setActiveResource] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({});

  useEffect(() => {
    const loadAssessmentFocus = async () => {
      try {
        const { data } = await assessmentAPI.getResults();
        const results = data?.results || [];
        if (results.length > 0) {
          // Sort by highest normalized score percentage
          const sorted = [...results].sort((a, b) => {
            const pctA = (a.totalScore || 0) / (a.maxScore || 40);
            const pctB = (b.totalScore || 0) / (b.maxScore || 40);
            return pctB - pctA;
          });
          const cats = sorted
            .map((r) => ASSESSMENT_CATEGORY_MAP[r.assessmentId])
            .filter(Boolean);
          setRecommendedCategories([...new Set(cats)]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAssessmentFocus();
  }, []);

  const handleFeedback = (id, type) => {
    setFeedbackMap((prev) => ({ ...prev, [id]: type }));
    addToast(`Marked as ${type === 'helpful' ? 'helpful' : 'not helpful'}`, 'success');
  };

  const toggleStep = (resId, idx) => {
    const key = `${resId}_${idx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getIcon = (type) => {
    if (type === 'AUDIO') return <Headphones className="w-5 h-5" />;
    if (type === 'VIDEO') return <PlayCircle className="w-5 h-5" />;
    if (type === 'JOURNAL' || type === 'WORKSHEET') return <PenTool className="w-5 h-5" />;
    return <BookOpen className="w-5 h-5" />;
  };

  if (loading) return <LoadingSpinner fullPage />;

  const primaryCategory = recommendedCategories[0] || null;
  const pickBalanced = (pool, count) => {
    const picked = [];
    const video = pool.find((r) => r.type === 'VIDEO');
    const audio = pool.find((r) => r.type === 'AUDIO');
    const technique = pool.find((r) => r.type === 'ACTIVITY' || r.type === 'WORKSHEET');
    if (video) picked.push(video);
    if (audio && picked.length < count) picked.push(audio);
    if (technique && picked.length < count) picked.push(technique);
    for (const item of pool) {
      if (picked.length >= count) break;
      if (!picked.some((p) => p._id === item._id)) picked.push(item);
    }
    return picked.slice(0, count);
  };

  const displayedResources = (() => {
    if (!primaryCategory) {
      return [
        RESOURCE_LIST.find((r) => r._id === 'v5'),
        RESOURCE_LIST.find((r) => r._id === 'a1'),
        RESOURCE_LIST.find((r) => r._id === 't1')
      ].filter(Boolean);
    }
    const primaryPool = RESOURCE_LIST.filter((r) => r.category === primaryCategory);
    const secondaryCategory = recommendedCategories[1];
    if (!secondaryCategory) {
      return pickBalanced(primaryPool, 3);
    }
    const secondaryPool = RESOURCE_LIST.filter((r) => r.category === secondaryCategory);
    return [...pickBalanced(primaryPool, 2), ...pickBalanced(secondaryPool, 2)];
  })();

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-8 pb-20 animate-in fade-in duration-500 font-sans pt-4">
      <div className="border-b border-[#EEEEEC] pb-5">
        <h1 className="text-2xl font-bold text-[#181818] tracking-tight mb-1">Recommended Resources</h1>
        <p className="text-sm text-[#555555]">
          {primaryCategory
            ? `Personalized from your assessment results (${recommendedCategories.slice(0, 2).join(' · ')})`
            : 'Personalized videos, audios, and techniques based on your assessment.'}
        </p>
      </div>

      {displayedResources.length === 0 ? (
        <div className="bg-white border border-[#DCDCDC] rounded-2xl p-10 text-center text-sm text-[#555555]">
          No resources found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedResources.map((rec) => (
            <div
              key={rec._id}
              className="bg-white border border-[#DCDCDC] rounded-2xl flex flex-col hover:border-[#181818] transition-all overflow-hidden shadow-sm"
            >
              <div className="h-28 bg-[#F5F5F2] w-full flex items-center justify-center border-b border-[#EEEEEC] relative">
                <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center text-[#181818] shadow-sm">
                  {getIcon(rec.type)}
                </div>
                {rec.recommended && (
                  <div className="absolute top-3 left-3 bg-[#181818] text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <Bookmark size={11} /> Recommended
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#71717A] mb-2">
                  {rec.category} · {rec.duration}
                </p>

                <h4 className="font-bold text-[#181818] text-base mb-1.5 leading-snug">{rec.title}</h4>

                <p className="text-sm text-[#555555] mb-5 flex-1 leading-relaxed line-clamp-2">{rec.desc}</p>

                <div className="flex items-center justify-between pt-3.5 border-t border-[#EEEEEC] mt-auto">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleFeedback(rec._id, 'helpful')}
                      className={`p-2 rounded-lg transition-colors ${
                        feedbackMap[rec._id] === 'helpful'
                          ? 'text-emerald-600 bg-emerald-50'
                          : 'text-[#858585] hover:text-emerald-600 hover:bg-emerald-50'
                      }`}
                      title="Helpful"
                    >
                      <ThumbsUp size={16} />
                    </button>
                    <button
                      onClick={() => handleFeedback(rec._id, 'not_helpful')}
                      className={`p-2 rounded-lg transition-colors ${
                        feedbackMap[rec._id] === 'not_helpful'
                          ? 'text-red-600 bg-red-50'
                          : 'text-[#858585] hover:text-red-600 hover:bg-red-50'
                      }`}
                      title="Not Helpful"
                    >
                      <ThumbsDown size={16} />
                    </button>
                  </div>
                  <button
                    onClick={() => setActiveResource(rec)}
                    className="bg-[#181818] text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#333333] transition-colors"
                  >
                    Open {rec.type === 'VIDEO' ? 'Video' : 'Guide'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resource Viewer Modal (YouTube Embed + Interactive Guide Steps) */}
      {activeResource && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-7 shadow-2xl border border-[#DCDCDC] space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-xs font-semibold text-[#666666] bg-[#F5F5F2] px-2.5 py-1 rounded-md">
                  {activeResource.category} · {activeResource.duration}
                </span>
                <h3 className="text-xl font-bold text-[#181818] mt-2">{activeResource.title}</h3>
              </div>
              <button
                onClick={() => setActiveResource(null)}
                className="text-[#858585] hover:text-[#181818]"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-[#555555] leading-relaxed">{activeResource.desc}</p>

            {activeResource.audioUrl && (
              <div className="p-4 rounded-2xl bg-[#F5F5F2] border border-[#DCDCDC] space-y-2">
                <p className="text-xs font-semibold text-[#555555] uppercase tracking-wider">Audio Player</p>
                <audio
                  controls
                  preload="metadata"
                  src={activeResource.audioUrl}
                  className="w-full"
                />
              </div>
            )}

            {activeResource.youtubeId && (
              <div className="space-y-3">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-[#DCDCDC]">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${activeResource.youtubeId}`}
                    title={activeResource.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <a
                  href={activeResource.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#181818] hover:underline"
                >
                  <ExternalLink size={13} /> Watch directly on YouTube
                </a>
              </div>
            )}

            {activeResource.steps && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#555555] uppercase tracking-wider">Guided Steps</p>
                {activeResource.steps.map((step, idx) => {
                  const done = Boolean(checkedSteps[`${activeResource._id}_${idx}`]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleStep(activeResource._id, idx)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                        done
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-[#F5F5F2] border-[#EEEEEC] text-[#181818]'
                      }`}
                    >
                      <CheckCircle2
                        size={17}
                        className={`mt-0.5 shrink-0 ${done ? 'text-emerald-600' : 'text-[#858585]'}`}
                      />
                      <span className={`text-sm ${done ? 'line-through opacity-75' : ''}`}>{step}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeResource.youtubeSearchUrl && !activeResource.youtubeId && (
              <a
                href={activeResource.youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5F5F2] border border-[#DCDCDC] text-xs font-semibold text-[#181818] hover:bg-[#EEEEEC]"
              >
                <PlayCircle size={15} /> Browse YouTube Videos on {activeResource.category}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
