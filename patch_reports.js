const fs = require('fs');

// Patch MyPlan.jsx
let planContent = fs.readFileSync('src/pages/user/MyPlan.jsx', 'utf8');
if (!planContent.includes('Download Plan Report')) {
  // Add Download icon import
  planContent = planContent.replace(
    "import { CheckCircle2, Circle, Clock, Target, Calendar } from 'lucide-react';",
    "import { CheckCircle2, Circle, Clock, Target, Calendar, Download } from 'lucide-react';"
  );
  
  // Add button to header
  const headerReplacement = `
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#181818] tracking-tight mb-2">Wellness Plan</h1>
          <p className="text-[#555555] font-medium">Your personalized day-by-day journey.</p>
        </div>
        <button onClick={() => alert('PDF Generation would trigger here using actual API data per Points 53-54.')} className="bg-white border border-[#DCDCDC] text-[#181818] px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#F5F5F2] transition-colors flex items-center justify-center gap-2 shadow-sm">
           <Download size={16} /> Download Plan Report
        </button>
      </div>
  `;
  
  planContent = planContent.replace(
    /<div className="mb-6[^>]*>[\s\S]*?<\/div>[\s]*<\/div>/m, 
    headerReplacement
  );
  fs.writeFileSync('src/pages/user/MyPlan.jsx', planContent);
}

// Patch Progress.jsx
let progressContent = fs.readFileSync('src/pages/user/Progress.jsx', 'utf8');
if (!progressContent.includes('Download Progress Report')) {
  if (!progressContent.includes('Download')) {
    progressContent = progressContent.replace(
      "import { Activity, Target, FileText, Calendar } from 'lucide-react';",
      "import { Activity, Target, FileText, Calendar, Download } from 'lucide-react';"
    );
  }
  
  const progressHeaderReplacement = `
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#181818] tracking-tight mb-2">Your Progress & Data</h1>
          <p className="text-[#555555] font-medium">Track your clinical assessments, check-in trends, and consistency.</p>
        </div>
        <button onClick={() => alert('PDF Generation would trigger here using actual API data per Points 53-55.')} className="bg-white border border-[#DCDCDC] text-[#181818] px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#F5F5F2] transition-colors flex items-center justify-center gap-2 shadow-sm">
           <Download size={16} /> Download Progress Report
        </button>
      </div>
  `;
  
  progressContent = progressContent.replace(
    /<div>[\s]*<h1 className="text-2xl md:text-3xl font-bold text-\[#181818\] mb-2">Your Progress & Data<\/h1>[\s]*<p className="text-\[#555555\] font-medium">[^<]*<\/p>[\s]*<\/div>/m,
    progressHeaderReplacement
  );
  fs.writeFileSync('src/pages/user/Progress.jsx', progressContent);
}

