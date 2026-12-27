const WellnessPlan = require('../models/WellnessPlan');
const Resource = require('../models/Resource');

const DOMAIN_TEMPLATES = {
  stress: {
    morning: [
      { title: 'Box Breathing Reset (4-4-4-4)', type: 'AUDIO', duration: '5 min', purpose: 'Settle your nervous system before the day accelerates.' },
      { title: 'Progressive Shoulder & Neck Release', type: 'ACTIVITY', duration: '5 min', purpose: 'Release physical tension held from yesterday.' },
      { title: 'Single-Priority Morning Plan', type: 'READ', duration: '5 min', purpose: 'Pick one essential focus instead of carrying ten urgencies.' }
    ],
    afternoon: [
      { title: 'Midday Stress Check & Micro-Pause', type: 'ACTIVITY', duration: '5 min', purpose: 'Spot one tense moment early and slow your response.' },
      { title: '5-Minute Screen-Free Reset', type: 'ACTIVITY', duration: '5 min', purpose: 'Step away, hydrate, and rest your visual attention.' },
      { title: 'Tension-to-Action Sort', type: 'ACTIVITY', duration: '5 min', purpose: 'Separate what you can control right now from what can wait.' }
    ],
    evening: [
      { title: 'The 5-Minute Evening Unwind', type: 'JOURNAL', duration: '5 min', purpose: 'Name one stressor you are choosing to put down tonight.' },
      { title: 'Guided Decompression Breathwork', type: 'AUDIO', duration: '8 min', purpose: 'Shift your body from high alert into recovery.' },
      { title: 'Tomorrow Buffer List', type: 'JOURNAL', duration: '5 min', purpose: 'Move unfinished tasks onto paper so your mind can rest.' }
    ]
  },
  anxiety: {
    morning: [
      { title: 'Mindful Breathing Anchor', type: 'AUDIO', duration: '5 min', purpose: 'Ground attention in the present instead of rushing ahead.' },
      { title: 'Steady Start Grounding (5-4-3-2-1)', type: 'ACTIVITY', duration: '5 min', purpose: 'Bring awareness back into your physical surroundings.' },
      { title: 'Gentle Morning Intention', type: 'READ', duration: '5 min', purpose: 'Set one realistic, compassionate expectation for today.' }
    ],
    afternoon: [
      { title: 'Scheduled Worry Park', type: 'ACTIVITY', duration: '5 min', purpose: 'Write down one looping worry to revisit later instead of now.' },
      { title: 'Fact vs. Fear Reality Check', type: 'ACTIVITY', duration: '5 min', purpose: 'Notice one anxious assumption and test the evidence calmly.' },
      { title: 'Extended-Exhale Calm Down', type: 'AUDIO', duration: '5 min', purpose: 'Use longer exhales to quiet sudden restlessness.' }
    ],
    evening: [
      { title: 'Evening Worry Release Journal', type: 'JOURNAL', duration: '8 min', purpose: 'Clear racing thoughts out of your head before bed.' },
      { title: 'Rumination Detachment Reflection', type: 'JOURNAL', duration: '5 min', purpose: 'Notice what stayed quiet when you let go of over-analyzing.' },
      { title: 'Calm Reassurance Note', type: 'JOURNAL', duration: '5 min', purpose: 'Write one grounded reminder for tomorrow morning.' }
    ]
  },
  sleep: {
    morning: [
      { title: 'Morning Daylight Reset', type: 'ACTIVITY', duration: '5 min', purpose: 'Anchor your circadian rhythm with natural morning light.' },
      { title: 'Consistent Wake-Time Check', type: 'ACTIVITY', duration: '3 min', purpose: 'Build steady sleep pressure for tonight.' },
      { title: 'Energy Pacing Check-In', type: 'READ', duration: '5 min', purpose: 'Notice how last night’s rest affects today’s rhythm.' }
    ],
    afternoon: [
      { title: 'Caffeine Cutoff Reminder', type: 'ACTIVITY', duration: '2 min', purpose: 'Protect deep sleep quality later tonight.' },
      { title: 'Short Restorative Stretch', type: 'ACTIVITY', duration: '5 min', purpose: 'Ease afternoon fatigue without disrupting bedtime.' },
      { title: 'Midday Sunlight & Hydration', type: 'ACTIVITY', duration: '5 min', purpose: 'Support alertness now so sleep feels natural tonight.' }
    ],
    evening: [
      { title: '4-7-8 Bedtime Breathing', type: 'AUDIO', duration: '8 min', purpose: 'Slow your heart rate and prepare your body for rest.' },
      { title: 'Sleep Environment Audit', type: 'ACTIVITY', duration: '5 min', purpose: 'Dim lights, cool the room, and move screens out of reach.' },
      { title: 'Nature Stream Wind-Down', type: 'AUDIO', duration: '10 min', purpose: 'Ease mental chatter into quiet rest.' }
    ]
  },
  mood: {
    morning: [
      { title: 'Gentle Morning Check-In', type: 'JOURNAL', duration: '5 min', purpose: 'Name how you feel without judging it.' },
      { title: 'Warmth & Sunlight Start', type: 'ACTIVITY', duration: '5 min', purpose: 'Start with one small uplifting physical cue.' },
      { title: 'One Manageable Win', type: 'READ', duration: '5 min', purpose: 'Choose one low-effort task that builds momentum.' }
    ],
    afternoon: [
      { title: 'Small Movement Break', type: 'ACTIVITY', duration: '5 min', purpose: 'Shift stagnant energy with a brief walk or stretch.' },
      { title: 'Positive Connection Micro-Step', type: 'ACTIVITY', duration: '5 min', purpose: 'Send a brief message to someone supportive.' },
      { title: 'Calm Strings Pause', type: 'AUDIO', duration: '5 min', purpose: 'Give your mind a soft emotional reset.' }
    ],
    evening: [
      { title: 'Three Steady Moments Log', type: 'JOURNAL', duration: '5 min', purpose: 'Notice three small moments that felt neutral or good.' },
      { title: 'Self-Kindness Reflection', type: 'JOURNAL', duration: '5 min', purpose: 'Offer yourself one encouraging sentence for showing up today.' },
      { title: 'Evening Comfort Routine', type: 'ACTIVITY', duration: '10 min', purpose: 'Close the day with a calm, familiar ritual.' }
    ]
  },
  general_wellbeing: {
    morning: [
      { title: 'Intentional Morning Breath', type: 'AUDIO', duration: '5 min', purpose: 'Begin the day clear-headed and unhurried.' },
      { title: 'Top-Two Priorities Check', type: 'READ', duration: '5 min', purpose: 'Focus energy on what genuinely matters today.' },
      { title: 'Hydration & Posture Reset', type: 'ACTIVITY', duration: '3 min', purpose: 'Ground your energy through simple physical care.' }
    ],
    afternoon: [
      { title: 'Mindful Task Transition', type: 'ACTIVITY', duration: '5 min', purpose: 'Take three slow breaths between major blocks of work.' },
      { title: 'Midday Awareness Pause', type: 'ACTIVITY', duration: '5 min', purpose: 'Check your stress, focus, and energy mid-course.' },
      { title: 'Short Walk & Look Away', type: 'ACTIVITY', duration: '8 min', purpose: 'Refresh concentration naturally.' }
    ],
    evening: [
      { title: 'Daily Highlight Reflection', type: 'JOURNAL', duration: '5 min', purpose: 'Capture one meaningful thing from today.' },
      { title: 'Gentle Unplug Routine', type: 'ACTIVITY', duration: '10 min', purpose: 'Create a calm boundary between day and rest.' },
      { title: 'Tomorrow Clarity Note', type: 'JOURNAL', duration: '5 min', purpose: 'Note one simple step for tomorrow.' }
    ]
  }
};

exports.generatePlan = async (userPersonalization) => {
  const { userId, primaryDomain, priorityAreas = [], assessmentSources = [] } = userPersonalization;

  const domainNames = priorityAreas.map((p) => p.domain);
  const availableResources = await Resource.find({ domains: { $in: domainNames }, active: true });

  const totalDays = userPersonalization.preferredDuration || 15;
  const planItems = [];

  for (let day = 1; day <= totalDays; day++) {
    const primary = priorityAreas[0]?.domain || primaryDomain || 'general_wellbeing';
    const secondary = priorityAreas[1]?.domain || primary;
    const focusDomain = day % 2 === 0 ? secondary : primary;

    const tmpl = DOMAIN_TEMPLATES[focusDomain] || DOMAIN_TEMPLATES.general_wellbeing;
    const morningT = tmpl.morning[(day - 1) % tmpl.morning.length];
    const afternoonT = tmpl.afternoon[(day - 1) % tmpl.afternoon.length];
    const eveningT = tmpl.evening[(day - 1) % tmpl.evening.length];

    const domainResources = availableResources.filter((r) => Array.isArray(r.domains) && r.domains.includes(focusDomain));
    const morningR = domainResources.length > 0 ? domainResources[day % domainResources.length] : null;
    const eveningR = domainResources.length > 0 ? domainResources[(day + 1) % domainResources.length] : null;

    planItems.push({
      day,
      time: '09:00',
      title: morningT.title,
      type: morningT.type,
      domain: focusDomain,
      duration: morningT.duration,
      purpose: morningT.purpose,
      whyIncluded: `Tailored to your ${focusDomain.replace('_', ' ')} focus.`,
      resourceId: morningR ? morningR._id : null,
      completed: false
    });

    planItems.push({
      day,
      time: '13:00',
      title: afternoonT.title,
      type: afternoonT.type,
      domain: focusDomain,
      duration: afternoonT.duration,
      purpose: afternoonT.purpose,
      whyIncluded: `Builds steady daily habits for ${focusDomain.replace('_', ' ')}.`,
      resourceId: null,
      completed: false
    });

    planItems.push({
      day,
      time: '20:00',
      title: eveningT.title,
      type: eveningT.type,
      domain: focusDomain,
      duration: eveningT.duration,
      purpose: eveningT.purpose,
      whyIncluded: `Supports evening recovery and consistency.`,
      resourceId: eveningR ? eveningR._id : null,
      completed: false
    });
  }

  let phases = [];
  if (totalDays === 15) {
    phases = [
      { title: 'Phase 1 — Foundation', startDay: 1, endDay: 5, items: planItems.filter((i) => i.day >= 1 && i.day <= 5) },
      { title: 'Phase 2 — Build', startDay: 6, endDay: 10, items: planItems.filter((i) => i.day >= 6 && i.day <= 10) },
      { title: 'Phase 3 — Practice', startDay: 11, endDay: 15, items: planItems.filter((i) => i.day >= 11 && i.day <= 15) }
    ];
  } else {
    phases = [
      { title: 'Phase 1 — Foundation', startDay: 1, endDay: 7, items: planItems.filter((i) => i.day >= 1 && i.day <= 7) },
      { title: 'Phase 2 — Build', startDay: 8, endDay: 15, items: planItems.filter((i) => i.day >= 8 && i.day <= 15) },
      { title: 'Phase 3 — Practice', startDay: 16, endDay: 23, items: planItems.filter((i) => i.day >= 16 && i.day <= 23) },
      { title: 'Phase 4 — Consolidate', startDay: 24, endDay: totalDays, items: planItems.filter((i) => i.day >= 24 && i.day <= totalDays) }
    ];
  }

  await WellnessPlan.updateMany({ userId, status: 'ACTIVE' }, { $set: { status: 'PAUSED' } });

  const resultIds = assessmentSources.map((s) => s.resultId).filter(Boolean);

  const newPlan = await WellnessPlan.create({
    userId,
    primaryDomain: primaryDomain || 'general_wellbeing',
    secondaryDomains: userPersonalization.secondaryDomains || [],
    duration: totalDays,
    status: 'DRAFT',
    phases,
    generatedFrom: {
      assessmentResults: resultIds,
      personalizationVersion: userPersonalization.version || 1
    }
  });

  return newPlan;
};
