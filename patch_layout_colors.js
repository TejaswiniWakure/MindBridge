const fs = require('fs');
const file = 'src/layouts/UserLayout.jsx';

if (fs.existsSync(file)) {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/#F4F8FB/g, '#F5F5F2');
  content = content.replace(/#0F172A/g, '#181818');
  content = content.replace(/slate-500/g, '[#555555]');
  content = content.replace(/slate-400/g, '[#858585]');
  content = content.replace(/blue-50/g, '[#EEEEEC]');
  content = content.replace(/border-gray-200/g, 'border-[#DCDCDC]');
  
  fs.writeFileSync(file, content);
}
