const WellnessPlan = require('../models/WellnessPlan');
const Resource = require('../models/Resource');

/**
 * Generates a structured 3-phase Wellness Plan dynamically weighted by Personalization data.
 */
exports.generatePlan = async (userPersonalization) => {
  const { userId, primaryDomain, priorityAreas, assessmentSources } = userPersonalization;

  const domainNames = priorityAreas.map(p => p.domain);
  const availableResources = await Resource.find({ domains: { $in: domainNames }, active: true });

  const totalDays = userPersonalization.preferredDuration || 15; // Temporarily using 15 to make UI testing faster for now, but fully dynamic
  const planItems = [];

  for (let day = 1; day <= totalDays; day++) {
    const primary = priorityAreas[0]?.domain || primaryDomain;
    const secondary = priorityAreas[1]?.domain || primaryDomain;
    
    // Day type alternates
    const focusDomain = day % 2 === 0 ? secondary : primary;
    const resources = availableResources.filter(r => r.domains.includes(focusDomain));
    
    // Select a random resource or generic task
    const morningR = resources[day % resources.length];
    const eveningR = resources[(day + 1) % resources.length];

    planItems.push({
      day,
      time: 'Morning',
      title: morningR ? `Read: ${morningR.title}` : `Morning ${focusDomain} Check-in`,
      type: 'READ',
      domain: focusDomain,
      duration: '10 mins',
      purpose: `Set intentions and focus on ${focusDomain}.`,
      whyIncluded: `Based on your recent assessment scores in ${focusDomain}.`,
      resourceId: morningR ? morningR._id : null
    });
    
    planItems.push({
      day,
      time: 'Afternoon',
      title: `Daily ${focusDomain} Application`,
      type: 'ACTIVITY',
      domain: focusDomain,
      duration: '5 mins',
      purpose: `Apply strategies to manage ${focusDomain} throughout the day.`,
      whyIncluded: `To build resilience and habituate the strategy.`,
      resourceId: null
    });

    planItems.push({
      day,
      time: 'Evening',
      title: eveningR ? `Exercise: ${eveningR.title}` : `Evening Reflection`,
      type: 'JOURNAL',
      domain: focusDomain,
      duration: '15 mins',
      purpose: `Review the day and disconnect.`,
      whyIncluded: `Evening routines significantly improve sleep and reduce next-day stress.`,
      resourceId: eveningR ? eveningR._id : null
    });
  }

  let phases = [];
  if (totalDays === 15) {
    phases = [
      { title: 'Phase 1 — Foundation', startDay: 1, endDay: 5, items: planItems.filter(i => i.day >= 1 && i.day <= 5) },
      { title: 'Phase 2 — Build', startDay: 6, endDay: 10, items: planItems.filter(i => i.day >= 6 && i.day <= 10) },
      { title: 'Phase 3 — Practice', startDay: 11, endDay: 15, items: planItems.filter(i => i.day >= 11 && i.day <= 15) }
    ];
  } else if (totalDays === 20) {
    phases = [
      { title: 'Phase 1 — Foundation', startDay: 1, endDay: 5, items: planItems.filter(i => i.day >= 1 && i.day <= 5) },
      { title: 'Phase 2 — Build', startDay: 6, endDay: 10, items: planItems.filter(i => i.day >= 6 && i.day <= 10) },
      { title: 'Phase 3 — Practice', startDay: 11, endDay: 15, items: planItems.filter(i => i.day >= 11 && i.day <= 15) },
      { title: 'Phase 4 — Consolidate', startDay: 16, endDay: 20, items: planItems.filter(i => i.day >= 16 && i.day <= 20) }
    ];
  } else {
    // 30 days
    phases = [
      { title: 'Phase 1 — Foundation', startDay: 1, endDay: 7, items: planItems.filter(i => i.day >= 1 && i.day <= 7) },
      { title: 'Phase 2 — Build', startDay: 8, endDay: 15, items: planItems.filter(i => i.day >= 8 && i.day <= 15) },
      { title: 'Phase 3 — Practice', startDay: 16, endDay: 23, items: planItems.filter(i => i.day >= 16 && i.day <= 23) },
      { title: 'Phase 4 — Consolidate', startDay: 24, endDay: 30, items: planItems.filter(i => i.day >= 24 && i.day <= 30) }
    ];
  }

  await WellnessPlan.updateMany({ userId, status: 'ACTIVE' }, { $set: { status: 'PAUSED' } });

  const resultIds = assessmentSources.map(s => s.resultId).filter(Boolean);

  const newPlan = await WellnessPlan.create({
    userId,
    primaryDomain,
    secondaryDomains: userPersonalization.secondaryDomains,
    duration: totalDays,
    status: 'DRAFT',
    phases,
    generatedFrom: {
      assessmentResults: resultIds,
      personalizationVersion: userPersonalization.version
    }
  });

  return newPlan;
};
