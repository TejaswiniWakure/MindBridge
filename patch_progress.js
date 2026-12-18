const fs = require('fs');
const file = 'src/pages/user/Progress.jsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('checkInHistory')) {
  // Add state for check-ins
  content = content.replace(
    'const [loading, setLoading] = useState(true);',
    'const [checkInHistory, setCheckInHistory] = useState([]);\n  const [loading, setLoading] = useState(true);'
  );
  
  // Add API call
  content = content.replace(
    'API.get(\'/progress/summary\').catch(() => ({ data: null })),',
    'API.get(\'/progress/summary\').catch(() => ({ data: null })),\n           API.get(\'/mood\').catch(() => ({ data: { logs: [] } })),'
  );
  
  content = content.replace(
    'const [progressRes, assessRes] = await Promise.all([',
    'const [progressRes, moodRes, assessRes] = await Promise.all(['
  );
  
  content = content.replace(
    'setData(progressRes.data);',
    'setData(progressRes.data);\n        setCheckInHistory(moodRes.data?.logs || []);'
  );
  
  // Add UI for check-in trends
  const trendUI = `
      {/* SECTION 3: CHECK-IN TRENDS */}
      <div className="space-y-4">
         <h3 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase flex items-center gap-2">
           <Activity className="w-4 h-4" /> Check-in Trends
         </h3>
         
         {checkInHistory.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center shadow-sm">
               <p className="text-slate-400 font-medium text-sm">No check-in data available to generate trends.</p>
            </div>
         ) : (
            <div className="bg-white border border-gray-200 p-6 md:p-8 rounded-3xl shadow-sm">
               <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={checkInHistory.slice().reverse()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey={(d) => new Date(d.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} domain={[1, 5]} ticks={[1,2,3,4,5]} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)', fontSize: '12px', fontWeight: 'bold' }}
                      />
                      <Line type="monotone" dataKey="scores.stress" name="Stress" stroke="#0F172A" strokeWidth={3} dot={{ r: 3, fill: '#0F172A' }} />
                      <Line type="monotone" dataKey="scores.mood" name="Mood" stroke="#3B82F6" strokeWidth={2} dot={{ r: 2, fill: '#3B82F6' }} />
                      <Line type="monotone" dataKey="scores.sleep" name="Sleep" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 2, fill: '#8B5CF6' }} />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>
         )}
      </div>
  `;
  
  content = content.replace(
    '    </div>\n  );\n};',
    trendUI + '\n    </div>\n  );\n};'
  );
  
  fs.writeFileSync(file, content);
}
