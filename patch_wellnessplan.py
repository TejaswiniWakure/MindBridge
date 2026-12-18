import re

with open('services/wellnessPlan.service.js', 'r') as f:
    content = f.read()

new_gen = """exports.generatePlan = async (userPersonalization) => {
  const { userId, primaryDomain, priorityAreas, assessmentSources } = userPersonalization;

  const domainNames = priorityAreas.map(p => p.domain);
  const availableResources = await Resource.find({ domains: { $in: domainNames }, active: true });

  const totalDays = 15;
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
      type: 'READING',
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
      type: 'REFLECTION',
      domain: focusDomain,
      duration: '15 mins',
      purpose: `Review the day and disconnect.`,
      whyIncluded: `Evening routines significantly improve sleep and reduce next-day stress.`,
      resourceId: eveningR ? eveningR._id : null
    });
  }

  const phases = [
    { title: 'Phase 01 — Understand', startDay: 1, endDay: 5, items: planItems.filter(i => i.day >= 1 && i.day <= 5) },
    { title: 'Phase 02 — Build', startDay: 6, endDay: 10, items: planItems.filter(i => i.day >= 6 && i.day <= 10) },
    { title: 'Phase 03 — Consolidate', startDay: 11, endDay: 15, items: planItems.filter(i => i.day >= 11 && i.day <= 15) }
  ];

  await WellnessPlan.updateMany({ userId, status: 'ACTIVE' }, { $set: { status: 'PAUSED' } });

  const resultIds = assessmentSources.map(s => s.resultId).filter(Boolean);

  const newPlan = await WellnessPlan.create({
    userId,
    primaryDomain,
    secondaryDomains: userPersonalization.secondaryDomains,
    duration: 15,
    phases,
    generatedFrom: {
      assessmentResults: resultIds,
      personalizationVersion: userPersonalization.version
    }
  });

  return newPlan;
};"""

regex = r'exports\.generatePlan = async \(userPersonalization\) => \{.*?return newPlan;\n\};'
content = re.sub(regex, new_gen, content, flags=re.DOTALL)

with open('services/wellnessPlan.service.js', 'w') as f:
    f.write(content)
