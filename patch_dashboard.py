import re

with open('src/pages/user/Dashboard.jsx', 'r') as f:
    content = f.read()

old_header = """      {/* Primary Focus Area */}
      {personalization.isPlanComplete && ("""

new_header = """      {/* Primary Focus Area */}
      {personalization.planStatus === 'DRAFT' && (
        <div className="bg-amber-100 border border-amber-300 rounded-3xl p-6 mb-6 shadow-sm flex flex-col md:flex-row items-center justify-between">
          <div>
            <h3 className="font-bold text-amber-900 text-lg">Your Plan Draft is Ready</h3>
            <p className="text-amber-800 text-sm">Review your new 15-day clinical path to activate it.</p>
          </div>
          <button onClick={() => window.location.href='/app/plan'} className="mt-4 md:mt-0 px-8 py-3 bg-amber-600 text-white rounded-full font-bold hover:bg-amber-700 transition-colors whitespace-nowrap">Review & Approve</button>
        </div>
      )}
      {personalization.isPlanComplete && ("""

content = content.replace(old_header, new_header)

old_today_header = """          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-serif font-bold text-[#181818]">Today's Work</h2>
            <span className="text-sm font-bold text-[#858585]">Day 6 of 15</span>
          </div>"""

new_today_header = """          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-serif font-bold text-[#181818]">Today's Work</h2>
            <span className="text-sm font-bold text-[#858585]">{personalization.planStatus === 'ACTIVE' ? `Day ${personalization.currentDay} of ${personalization.planDuration}` : 'Review Draft Plan'}</span>
          </div>"""

content = content.replace(old_today_header, new_today_header)

with open('src/pages/user/Dashboard.jsx', 'w') as f:
    f.write(content)
