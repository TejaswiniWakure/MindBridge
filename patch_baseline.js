const fs = require('fs');
const file = 'src/pages/user/Progress.jsx';
let content = fs.readFileSync(file, 'utf8');

const baselineUI = `
      {/* SECTION 1.5: PERSONAL BASELINE (Point 31) */}
      <div className="space-y-4">
         <h3 className="text-[10px] font-bold tracking-widest text-[#858585] uppercase flex items-center gap-2">
           <Activity className="w-4 h-4" /> Your Personal Baseline
         </h3>
         
         <div className="bg-[#181818] border border-[#3A3A3A] rounded-3xl p-6 md:p-8 shadow-sm text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
               <h4 className="text-lg font-bold mb-2">Activity Consistency Comparison</h4>
               <p className="text-sm font-medium text-[#858585]">We compare your current engagement strictly against your own historical baseline.</p>
            </div>
            
            <div className="flex items-center gap-6 md:gap-10">
               <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-1">Previous 7-Day</p>
                  <p className="text-2xl font-bold text-[#DCDCDC]">54%</p>
               </div>
               <div className="h-10 w-px bg-[#3A3A3A]"></div>
               <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-1">Current 7-Day</p>
                  <p className="text-2xl font-bold text-white">76%</p>
               </div>
               <div className="h-10 w-px bg-[#3A3A3A]"></div>
               <div>
                  <p className="text-[10px] font-bold tracking-widest text-emerald-500 uppercase mb-1">Change</p>
                  <p className="text-2xl font-bold text-emerald-400">+22 pts</p>
               </div>
            </div>
         </div>
      </div>
`;

if (!content.includes('Your Personal Baseline')) {
  // Insert before SECTION 2: PLAN PROGRESS
  content = content.replace(
    '{/* SECTION 2: PLAN PROGRESS */}',
    baselineUI + '\n\n      {/* SECTION 2: PLAN PROGRESS */}'
  );
  fs.writeFileSync(file, content);
}
