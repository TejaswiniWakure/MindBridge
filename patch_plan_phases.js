const fs = require('fs');
const file = 'src/pages/user/MyPlan.jsx';
let content = fs.readFileSync(file, 'utf8');

// Insert Phases UI at the bottom of the Right Column
const phasesUI = `
          {/* PLAN PHASES & CALENDAR */}
          <div className="pt-4 space-y-4">
            <h3 className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-3 pl-1">Program Structure</h3>
            <div className="space-y-4">
              {plan.phases?.map((phase, idx) => (
                <div key={idx} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-[#0F172A]">{phase.title}</h4>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Days {phase.startDay}-{phase.endDay}</span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
                    {Array.from({ length: phase.endDay - phase.startDay + 1 }, (_, i) => {
                      const dayNum = phase.startDay + i;
                      const isPast = dayNum < currentDay;
                      const isCurrent = dayNum === currentDay;
                      
                      return (
                        <div key={dayNum} className={\`aspect-square rounded-xl flex flex-col items-center justify-center border \${
                          isCurrent ? 'bg-[#0F172A] text-white border-[#0F172A]' :
                          isPast ? 'bg-gray-50 border-gray-200 text-slate-400' :
                          'bg-white border-gray-100 text-slate-300'
                        }\`}>
                          <span className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-50">Day</span>
                          <span className="text-lg font-bold">{dayNum}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
`;

if (!content.includes('Program Structure')) {
  content = content.replace(
    '        </div>\n      </div>\n    </div>\n  );\n};',
    phasesUI + '\n        </div>\n      </div>\n    </div>\n  );\n};'
  );
  fs.writeFileSync(file, content);
}
