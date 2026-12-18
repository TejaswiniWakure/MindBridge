const fs = require('fs');
const file = 'src/pages/user/MyPlan.jsx';
let content = fs.readFileSync(file, 'utf8');

// Replace state setter
content = content.replace(
  "setPlan(data.plan);",
  "setPlan(data);"
);

// Replace variable assignments
content = content.replace(
  /const currentDay = calculateDay\(\);\n  const todayItems = [^\n]+\n  const upcomingItems = [^\n]+\n  const totalCompleted = [^\n]+\n  const progressPercent = Math\.round\([^\n]+\n/,
  `const currentDay = plan.currentDay || 1;
  const todayItems = plan.todayItems || [];
  const upcomingItems = plan.upcomingItems || [];
  const totalCompleted = plan.totalCompleted || 0;
  const progressPercent = plan.progressPercentage || 0;
  
  // Expose the nested plan object for the UI
  const planData = plan.plan;
`
);

// We need to replace all `plan.` references to `planData.` inside the return block.
// To do this safely, we will just rewrite MyPlan.jsx entirely since it's cleaner.
