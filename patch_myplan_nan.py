import re

with open('src/pages/user/MyPlan.jsx', 'r') as f:
    content = f.read()

old_calc = """  const currentDay = plan.status === 'ACTIVE' ? Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1 : 1;
  const todayTasks = plan.phases.flatMap(p => p.items).filter(i => i.day === currentDay);"""

new_calc = """  let currentDay = 1;
  if (plan.status === 'ACTIVE') {
    if (plan.startDate) {
      currentDay = Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1;
    } else {
      // Fallback if startDate is missing for some reason
      currentDay = Math.floor((new Date() - new Date(plan.createdAt)) / (1000 * 60 * 60 * 24)) + 1;
    }
  }
  
  if (isNaN(currentDay) || currentDay < 1) currentDay = 1;
  if (currentDay > plan.duration) currentDay = plan.duration;

  const todayTasks = plan.phases ? plan.phases.flatMap(p => p.items || []).filter(i => i.day === currentDay) : [];"""

content = content.replace(old_calc, new_calc)

with open('src/pages/user/MyPlan.jsx', 'w') as f:
    f.write(content)
