const fs = require('fs');
const path = './src/pages/user/Onboarding.jsx';
let content = fs.readFileSync(path, 'utf8');

// Replace the handleDiscoveryNext to just set the assignments and move to step 7
// The existing handleDiscoveryNext already calculates `assigned`.

// Let's replace the step 7 render logic.
const newStep7 = `
        return (
          <div className="max-w-3xl mx-auto px-4 mt-8 animate-fade-in">
            <div className="mb-8">
              <h2 className="text-4xl font-serif text-[#181818] mb-4">Your Personalized Assessment Path</h2>
              <p className="text-[#555555] text-lg">
                Based on what you've shared, we've assigned {assignments.length} clinically validated {assignments.length === 1 ? 'assessment' : 'assessments'} to accurately measure your symptoms and tailor your plan.
              </p>
            </div>
            
            <div className="space-y-4 mt-8 mb-12">
              {assignments.map((ass, index) => (
                <div key={ass.id} className="p-8 border border-[#DCDCDC] rounded-3xl bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="text-[10px] font-bold text-[#858585] tracking-widest uppercase mb-2">Step {index + 1}</div>
                    <div className="text-2xl font-serif text-[#181818] font-bold mb-2">{ass.id}: {ass.name}</div>
                    <p className="text-[#555555] text-sm">{ass.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button 
                className="px-10 py-4 bg-[#202020] text-white rounded-full font-bold hover:bg-[#333333] transition-colors text-lg disabled:opacity-50" 
                onClick={async (e) => {
                  e.target.disabled = true;
                  try {
                    const token = localStorage.getItem('token');
                    await fetch('http://localhost:5001/api/users/onboarding/finalize', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                      },
                      body: JSON.stringify({ assignedAssessments: assignments.map(a => a.id) })
                    });
                    navigate('/app/assessments/' + assignments[0].id);
                  } catch(err) {
                    console.error(err);
                    e.target.disabled = false;
                  }
                }}
              >
                Begin Assessments
              </button>
            </div>
          </div>
        );
`;

const regex = /return \(\s*<div className="max-w-2xl mx-auto px-4 mt-8 animate-fade-in">[\s\S]*?(?=default: return null)/;
content = content.replace(regex, newStep7 + '\n\n      ');
fs.writeFileSync(path, content);
