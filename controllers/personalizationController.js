const UserPersonalization = require('../models/UserPersonalization');
const AssessmentResult = require('../models/AssessmentResult');

const MOTIVATIONAL_QUOTES = {
  stress: [
    'You do not have to carry everything at once. Take one small, steady step right now.',
    'Rest is not something you earn after breaking down; it is how you keep going.',
    'Pause for one slow breath. Your nervous system listens when you slow down.',
    'Doing what you can with what you have today is genuinely enough.',
    'Not every urgent feeling is an urgent emergency. Give yourself permission to pace your day.',
    'Small resets throughout the day protect your peace far better than waiting for a weekend.',
    'Let go of perfecting everything today. Progress made calmly still counts.',
    'Your shoulders do not need to stay raised to keep your life together. Drop them and exhale.',
    'A busy mind is not a failing mind — it is simply asking for a quieter moment.',
    'You have already handled hard weeks before. Give yourself credit for your resilience.',
    'One task, one breath, one quiet pause. That is how heavy days become manageable.',
    'Protect your energy the same way you protect your deadlines.'
  ],
  anxiety: [
    'Thoughts are loud visitors, not permanent facts. You are safe to let this moment pass.',
    'You do not need to solve tomorrow tonight. Come back to what is right in front of you.',
    'Your mind is trying to protect you, even when it overestimates the danger. Breathe gently.',
    'Feelings rise like waves and settle like waves. Stay anchored and let this one soften.',
    'Uncertainty is uncomfortable, not impossible. You can handle things one step at a time.',
    'Slowing your exhale sends a quiet signal of safety to your whole body.',
    'Worry rarely changes the future, but kindness toward yourself changes today.',
    'Even when your chest feels tight, you have the steadiness to get through the next five minutes.',
    'You are allowed to verify facts instead of believing every worst-case story your mind writes.',
    'Peace does not mean zero anxious thoughts — it means knowing they do not get to steer your day.',
    'Put both feet flat on the ground, look around the room, and remember you are here right now.',
    'Every time you pause instead of spiraling, you train your brain to trust calm again.'
  ],
  sleep: [
    'Tonight is not for fixing your life. Tomorrow can wait until morning.',
    'Dimming the lights and slowing down is already giving your body permission to rest.',
    'Even quiet rest with your eyes closed restores more energy than worrying about sleep.',
    'Let today be unfinished. Most things look lighter after a night of rest.',
    'A peaceful bedtime routine is a small promise you keep to tomorrow’s version of you.',
    'Your body knows how to sleep — your only job tonight is to make it comfortable enough to try.',
    'Release the urge to replay conversations from today. The day has already closed.',
    'Gentle consistency beats perfection. One calmer evening builds into better weeks of sleep.',
    'Give your mind a softer landing tonight: lower screens, soften breath, slow thoughts.',
    'Sleep improves when you stop grading yourself on how fast you fall asleep.',
    'Let every exhale loosen one small thought from the day you just lived.',
    'You deserve quiet nights where nothing is asked of you.'
  ],
  mood: [
    'Low energy days do not erase how far you have come. Be gentle with yourself today.',
    'You do not have to feel bright to take one caring action for yourself.',
    'Small moments of warmth — sunlight, water, a short walk — quietly add up.',
    'Heavy seasons change, even when they feel endless from the inside.',
    'Checking in on yourself today is a real act of strength, not a weakness.',
    'Celebrate the tiny wins today: getting up, showing up, reading these words.',
    'You are worthy of patience and care even on the days you feel disconnected.',
    'Progress is rarely a straight line. Slow days are still part of moving forward.',
    'If all you did today was keep going, you did something meaningful.',
    'Feelings are weather; they change with time, support, and gentle habits.',
    'Let yourself start small. One honest step opens space for the next.',
    'You never have to carry every heavy feeling silently — support is always allowed.'
  ],
  general_wellbeing: [
    'Small daily habits quietly shape a calmer, stronger life over time.',
    'Taking five minutes to understand yourself is one of the best investments you can make.',
    'Wellbeing is not a destination; it is how kindly you check in with yourself along the way.',
    'Every small intentional choice today supports the person you are becoming.',
    'Balance is built from steady, realistic routines — not extreme overhauls.',
    'Showing up for your wellbeing when things feel manageable keeps your foundation strong.',
    'Listen closely to your energy, protect your rest, and stay curious about what helps you thrive.',
    'Consistency with simple practices matters more than doing everything at once.',
    'You deserve routines that feel supportive, not stressful.',
    'Growth happens quietly in the ordinary moments you choose to care for yourself.',
    'Pause occasionally to notice what is already going well in your life.',
    'Your wellbeing matters every day, not only on the difficult ones.'
  ]
};

const ASSESSMENT_TO_DOMAIN = {
  'PSS-10': 'stress',
  'GAD-7': 'anxiety',
  ISI: 'sleep',
  'PHQ-9': 'mood',
  'WHO-5': 'general_wellbeing'
};

const DOMAIN_LABELS = {
  stress: 'Stress & Recovery',
  anxiety: 'Anxiety & Grounding',
  sleep: 'Sleep & Rest',
  mood: 'Mood & Hope',
  general_wellbeing: 'General Wellbeing'
};

function normalizeDomain(input) {
  const key = String(input || '').toLowerCase().trim();
  if (MOTIVATIONAL_QUOTES[key]) return key;
  return null;
}

function pickRandomQuote(domain, excludeText = '') {
  const safeDomain = normalizeDomain(domain) || 'general_wellbeing';
  const pool = MOTIVATIONAL_QUOTES[safeDomain];
  const filtered = excludeText ? pool.filter((q) => q !== excludeText) : pool;
  const source = filtered.length > 0 ? filtered : pool;
  const text = source[Math.floor(Math.random() * source.length)];
  return {
    text,
    domain: safeDomain,
    label: DOMAIN_LABELS[safeDomain] || 'Daily Encouragement'
  };
}

async function detectPrimaryDomainForUser(userId) {
  try {
    const p = await UserPersonalization.findOne({ userId });
    if (p?.primaryDomain && normalizeDomain(p.primaryDomain)) {
      return normalizeDomain(p.primaryDomain);
    }
  } catch {
    // continue to assessment fallback
  }

  try {
    const results = await AssessmentResult.find({
      $or: [{ user: userId }, { userId }]
    }).sort({ completedAt: -1, createdAt: -1 });

    if (results.length > 0) {
      const latestByCode = {};
      for (const r of results) {
        if (!latestByCode[r.assessmentId]) latestByCode[r.assessmentId] = r;
      }

      let bestDomain = 'general_wellbeing';
      let bestRatio = -1;
      for (const r of Object.values(latestByCode)) {
        const domain = ASSESSMENT_TO_DOMAIN[r.assessmentId];
        if (!domain) continue;
        const maxScore = r.maxScore || 40;
        const ratio = r.assessmentId === 'WHO-5'
          ? (maxScore - (r.totalScore || 0)) / maxScore
          : (r.totalScore || 0) / maxScore;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestDomain = domain;
        }
      }
      return bestDomain;
    }
  } catch {
    // default below
  }

  return 'general_wellbeing';
}

exports.getCurrentPersonalization = async (req, res) => {
  try {
    const p = await UserPersonalization.findOne({ userId: req.user._id });
    const detectedDomain = p?.primaryDomain || await detectPrimaryDomainForUser(req.user._id);
    const motivationQuote = pickRandomQuote(detectedDomain);

    if (!p) {
      return res.status(200).json({
        personalization: null,
        primaryDomain: detectedDomain,
        secondaryDomains: [],
        motivationQuote,
        checkInStats: {
          stress: { current: 0, trend: '-' },
          sleep: { current: 0, trend: '-' },
          energy: { current: 0, trend: '-' },
          mood: { current: 0, trend: '-' },
          anxiety: { current: 0, trend: '-' }
        },
        todayPlan: [],
        recommended: []
      });
    }

    res.status(200).json({
      personalization: p,
      primaryDomain: p.primaryDomain,
      secondaryDomains: p.secondaryDomains || [],
      motivationQuote,
      checkInStats: {
        stress: { current: 0, trend: '-' },
        sleep: { current: 0, trend: '-' },
        energy: { current: 0, trend: '-' },
        mood: { current: 0, trend: '-' },
        anxiety: { current: 0, trend: '-' }
      },
      todayPlan: [],
      recommended: []
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching personalization' });
  }
};

exports.getMotivationalQuote = async (req, res) => {
  try {
    const requestedDomain = normalizeDomain(req.query.domain);
    const domain = requestedDomain || await detectPrimaryDomainForUser(req.user._id);
    const exclude = req.query.exclude ? String(req.query.exclude) : '';
    const quote = pickRandomQuote(domain, exclude);
    res.status(200).json({ success: true, quote });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate motivational quote' });
  }
};
