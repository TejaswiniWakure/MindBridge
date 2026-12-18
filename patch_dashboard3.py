import re

with open('src/pages/user/Dashboard.jsx', 'r') as f:
    content = f.read()

old_plan_div = """      <div className="bg-[#292929] text-white rounded-3xl p-8 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-sm font-bold tracking-widest text-[#A8A8A8] uppercase">Primary Focus Area</h2>
            <div className="text-4xl font-serif font-bold capitalize">
              {personalization.primaryDomain.replace('_', ' ')}
            </div>
            {personalization.secondaryDomains?.length > 0 && (
              <p className="text-[#A8A8A8]">
                Also focusing on: {personalization.secondaryDomains.join(', ').replace('_', ' ')}
              </p>
            )}
          </div>
          <div className="flex-shrink-0">
            <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
              <span className="text-2xl font-bold">🎯</span>
            </div>
          </div>
        </div>
      </div>"""

new_plan_div = """      <div className="bg-[#292929] text-white rounded-3xl p-8 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-sm font-bold tracking-widest text-[#A8A8A8] uppercase">Primary Focus Area</h2>
              <div className="text-4xl font-serif font-bold capitalize">
                {personalization.primaryDomain.replace('_', ' ')}
              </div>
              {personalization.secondaryDomains?.length > 0 && (
                <p className="text-[#A8A8A8]">
                  Also focusing on: {personalization.secondaryDomains.join(', ').replace('_', ' ')}
                </p>
              )}
            </div>
            {personalization.planStatus === 'ACTIVE' && (
              <div className="flex gap-4 pt-2">
                <button onClick={() => window.location.href='/app/plan'} className="px-5 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-gray-200 transition-colors">View Full Plan</button>
                <button onClick={() => {
                  const token = localStorage.getItem('mindwell_token');
                  window.open(`http://localhost:5001/api/plans/current/report?token=${token}`, '_blank');
                }} className="px-5 py-2 bg-transparent border border-white text-white text-sm font-bold rounded-full hover:bg-white/10 transition-colors">Download PDF</button>
              </div>
            )}
          </div>
          <div className="flex-shrink-0">
            <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
              <span className="text-2xl font-bold">🎯</span>
            </div>
          </div>
        </div>
      </div>"""

content = content.replace(old_plan_div, new_plan_div)

with open('src/pages/user/Dashboard.jsx', 'w') as f:
    f.write(content)
