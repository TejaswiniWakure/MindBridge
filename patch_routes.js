const fs = require('fs');
let appCode = fs.readFileSync('src/App.jsx', 'utf8');

// Add imports
if (!appCode.includes('import { Goals }')) {
  appCode = appCode.replace(
    "import { Progress } from './pages/user/Progress';",
    "import { Progress } from './pages/user/Progress';\nimport { Goals } from './pages/user/Goals';\nimport { Insights } from './pages/user/Insights';\nimport { Journey } from './pages/user/Journey';"
  );
  
  // Add routes
  appCode = appCode.replace(
    '<Route path="progress" element={<Progress />} />',
    '<Route path="progress" element={<Progress />} />\n        <Route path="goals" element={<Goals />} />\n        <Route path="insights" element={<Insights />} />\n        <Route path="journey" element={<Journey />} />'
  );
  
  fs.writeFileSync('src/App.jsx', appCode);
}

let layoutCode = fs.readFileSync('src/layouts/UserLayout.jsx', 'utf8');
if (!layoutCode.includes("path: '/app/goals'")) {
  // Add icons to import
  layoutCode = layoutCode.replace(
    "import { Leaf, Home, Target, LineChart, CheckSquare, Bot, Users, Stethoscope, Calendar, BookOpen, UserCircle, LogOut, Lock } from 'lucide-react';",
    "import { Leaf, Home, Target, LineChart, CheckSquare, Bot, Users, Stethoscope, Calendar, BookOpen, UserCircle, LogOut, Lock, Lightbulb, Map, Flag } from 'lucide-react';"
  );
  
  // Add to sidebar
  layoutCode = layoutCode.replace(
    "{ name: 'Progress', path: '/app/progress', icon: LineChart, lockedBeforeOnboarding: true },",
    "{ name: 'Progress', path: '/app/progress', icon: LineChart, lockedBeforeOnboarding: true },\n        { name: 'Goals', path: '/app/goals', icon: Flag, lockedBeforeOnboarding: true },\n        { name: 'Insights', path: '/app/insights', icon: Lightbulb, lockedBeforeOnboarding: true },\n        { name: 'Journey & Milestones', path: '/app/journey', icon: Map, lockedBeforeOnboarding: true },"
  );
  
  fs.writeFileSync('src/layouts/UserLayout.jsx', layoutCode);
}
