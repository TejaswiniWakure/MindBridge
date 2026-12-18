import re

with open('src/pages/user/Onboarding.jsx', 'r') as f:
    content = f.read()

old_block = """      case 7:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-2 block">We've got a clearer picture</span>
              <h2 className="text-3xl font-serif font-bold text-[#181818] mb-2">Your next step</h2>
              <p className="text-[#555555]">Based on what you've shared, we'll start with a few questions focused on the areas that may be most relevant to you.</p>
              <p className="text-[10px] text-[#858585] font-bold tracking-widest uppercase mt-4">This is a screening process, not a diagnosis.</p>
            </div>
            
            <div className="space-y-4 mt-8">
              {assignments.map(ass => (
                <div key={ass.id} className="p-8 border border-[#DCDCDC] rounded-3xl bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="text-[10px] font-bold text-[#858585] tracking-widest uppercase mb-2">{ass.name}</div>
                    <div className="text-2xl font-serif text-[#181818] font-bold mb-2">{ass.id}</div>
                    <p className="text-[#555555] text-sm">{ass.desc}</p>
                  </div>
                  <button className="whitespace-nowrap px-8 py-3 bg-[#202020] text-white rounded-full font-bold hover:bg-[#333333] transition-colors" onClick={() => navigate('/app/assessments/' + ass.id)}>Start Assessment</button>
                </div>
              ))}
            </div>
          </div>
        );"""

new_block = """      case 7:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-[#858585] uppercase mb-2 block">We've got a clearer picture</span>
              <h2 className="text-3xl font-serif font-bold text-[#181818] mb-2">Your Personalized Assessment Path</h2>
              <p className="text-[#555555]">Based on what you've shared, we've assigned {assignments.length} clinically validated {assignments.length === 1 ? 'assessment' : 'assessments'} to accurately measure your symptoms.</p>
              <p className="text-[10px] text-[#858585] font-bold tracking-widest uppercase mt-4">This is a screening process, not a diagnosis.</p>
            </div>
            
            <div className="space-y-4 mt-8 mb-12">
              {assignments.map((ass, index) => (
                <div key={ass.id} className="p-8 border border-[#DCDCDC] rounded-3xl bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="text-[10px] font-bold text-[#858585] tracking-widest uppercase mb-2">Queue Step {index + 1}</div>
                    <div className="text-2xl font-serif text-[#181818] font-bold mb-2">{ass.id} — {ass.name}</div>
                    <p className="text-[#555555] text-sm">{ass.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-6 border-t border-[#DCDCDC]">
              <button 
                className="px-10 py-4 bg-[#202020] text-white rounded-full font-bold hover:bg-[#333333] transition-colors text-lg disabled:opacity-50" 
                onClick={async (e) => {
                  e.target.disabled = true;
                  e.target.innerText = "Saving queue...";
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
        );"""

content = content.replace(old_block, new_block)
with open('src/pages/user/Onboarding.jsx', 'w') as f:
    f.write(content)
