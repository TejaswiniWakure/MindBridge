import re

with open('src/pages/user/Dashboard.jsx', 'r') as f:
    content = f.read()

# Replace the "Personalized Plan" block
old_block = """        {/* Personalized Plan */}
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <h3 className="text-[10px] font-bold tracking-widest text-[#858585] uppercase">Today's Plan</h3>
            <span className="text-xs text-[#555555] font-medium">{personalization.todayPlan.length} tasks</span>
          </div>
          
          {personalization.todayPlan.length === 0 ? (
            <div className="bg-white border border-[#DCDCDC] rounded-3xl p-8 text-center shadow-sm">
              <p className="text-[#858585] font-medium">No tasks assigned for today yet.</p>
            </div>
          ) : (
            <div className="bg-white border border-[#DCDCDC] rounded-3xl shadow-sm overflow-hidden">
              {personalization.todayPlan.map((task, i) => (
                <div key={i} className="p-5 border-b border-[#EEEEEC] last:border-0 flex gap-4 hover:bg-[#F6F6F4] transition-colors cursor-pointer group">
                  <div className="pt-1">
                    <div className="w-5 h-5 rounded-full border-2 border-[#DCDCDC] group-hover:border-[#202020] transition-colors flex items-center justify-center"></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-[#181818]">{task.title}</span>
                      <span className="text-xs font-bold text-[#858585]">{task.time}</span>
                    </div>
                    <p className="text-sm text-[#555555]">{task.desc}</p>
                    <p className="text-xs font-bold text-[#858585] mt-2 uppercase tracking-wide">{task.duration}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>"""

new_block = """        {/* Personalized Plan */}
        <div className="space-y-4">
          <div className="flex justify-between items-end mb-2">
            <div>
              <h3 className="text-[10px] font-bold tracking-widest text-[#858585] uppercase">Today's Work</h3>
              <p className="text-xs font-bold text-[#202020]">Day {personalization.currentDay} of {personalization.planDuration}</p>
            </div>
            <span className="text-xs text-[#555555] font-bold bg-[#EEEEEC] px-3 py-1 rounded-full">
              {personalization.todayPlan.filter(t => t.completed).length} / {personalization.todayPlan.length} completed
            </span>
          </div>
          
          {personalization.todayPlan.length === 0 ? (
            <div className="bg-white border border-[#DCDCDC] rounded-3xl p-8 text-center shadow-sm">
              <p className="text-[#858585] font-medium">No tasks assigned for today yet.</p>
            </div>
          ) : (
            <div className="bg-white border border-[#DCDCDC] rounded-3xl shadow-sm overflow-hidden">
              {personalization.todayPlan.map((task) => (
                <div key={task._id} className="p-5 border-b border-[#EEEEEC] last:border-0 flex items-center gap-4 hover:bg-[#F6F6F4] transition-colors cursor-pointer" onClick={() => window.location.href='/app/tracking'}>
                  <div className="pt-0 flex-shrink-0">
                    {task.completed ? (
                       <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs">✓</div>
                    ) : (
                       <div className="w-6 h-6 rounded-full border-2 border-[#DCDCDC]"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <span className={`font-bold ${task.completed ? 'text-[#858585] line-through' : 'text-[#181818]'}`}>{task.title}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>"""

content = content.replace(old_block, new_block)

with open('src/pages/user/Dashboard.jsx', 'w') as f:
    f.write(content)
