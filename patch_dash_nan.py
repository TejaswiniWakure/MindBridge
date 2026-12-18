import re

with open('controllers/dashboardController.js', 'r') as f:
    content = f.read()

old_logic = """      if (plan.status === 'ACTIVE') {
          const daysSinceStart = Math.floor((new Date() - plan.startDate) / (1000 * 60 * 60 * 24)) + 1;
          currentDay = daysSinceStart;"""

new_logic = """      if (plan.status === 'ACTIVE') {
          let daysSinceStart = 1;
          if (plan.startDate) {
              daysSinceStart = Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1;
          } else {
              daysSinceStart = Math.floor((new Date() - new Date(plan.createdAt)) / (1000 * 60 * 60 * 24)) + 1;
          }
          if (isNaN(daysSinceStart) || daysSinceStart < 1) daysSinceStart = 1;
          currentDay = daysSinceStart;"""

content = content.replace(old_logic, new_logic)

with open('controllers/dashboardController.js', 'w') as f:
    f.write(content)
