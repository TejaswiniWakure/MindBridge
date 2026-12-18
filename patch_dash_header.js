const fs = require('fs');
const file = 'src/pages/user/Dashboard.jsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  '<div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500 font-sans">',
  `<div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500 font-sans">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-1">
          Good morning, {user?.name?.split(' ')[0] || 'User'}.
        </h1>
        <p className="text-slate-500 text-sm font-medium">Here is your daily wellness overview.</p>
      </div>`
);

fs.writeFileSync(file, content);
