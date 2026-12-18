import re

with open('services/wellnessPlan.service.js', 'r') as f:
    content = f.read()

old_logic = """  const totalDays = 15;
  const planItems = [];

  for (let day = 1; day <= totalDays; day++) {"""

new_logic = """  const totalDays = userPersonalization.preferredDuration || 15; // Temporarily using 15 to make UI testing faster for now, but fully dynamic
  const planItems = [];

  for (let day = 1; day <= totalDays; day++) {"""

content = content.replace(old_logic, new_logic)

old_phases = """  const phases = [
    { title: 'Phase 01 — Understand', startDay: 1, endDay: 5, items: planItems.filter(i => i.day >= 1 && i.day <= 5) },
    { title: 'Phase 02 — Build', startDay: 6, endDay: 10, items: planItems.filter(i => i.day >= 6 && i.day <= 10) },
    { title: 'Phase 03 — Consolidate', startDay: 11, endDay: 15, items: planItems.filter(i => i.day >= 11 && i.day <= 15) }
  ];"""

new_phases = """  let phases = [];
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
  }"""

content = content.replace(old_phases, new_phases)

content = content.replace("duration: 15,", "duration: totalDays,")

with open('services/wellnessPlan.service.js', 'w') as f:
    f.write(content)
