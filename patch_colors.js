const fs = require('fs');
const files = [
  'src/pages/user/MyPlan.jsx',
  'src/pages/user/Tracking.jsx',
  'src/pages/user/Progress.jsx',
  'src/pages/user/Goals.jsx',
  'src/pages/user/Insights.jsx',
  'src/pages/user/Journey.jsx'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    
    // Backgrounds
    content = content.replace(/#F4F8FB/g, '#F5F5F2');
    content = content.replace(/gray-50/g, '[#EEEEEC]');
    
    // Text and Surfaces
    content = content.replace(/#0F172A/g, '#181818');
    content = content.replace(/bg-black/g, 'bg-[#292929]');
    
    // Text grays
    content = content.replace(/slate-500/g, '[#555555]');
    content = content.replace(/slate-600/g, '[#555555]');
    content = content.replace(/slate-400/g, '[#858585]');
    content = content.replace(/slate-300/g, '[#DCDCDC]');
    
    // Borders
    content = content.replace(/border-gray-200/g, 'border-[#DCDCDC]');
    content = content.replace(/border-gray-100/g, 'border-[#EEEEEC]');
    content = content.replace(/border-gray-800/g, 'border-[#3A3A3A]');
    
    fs.writeFileSync(file, content);
  }
});
