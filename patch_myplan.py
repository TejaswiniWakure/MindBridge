import re

with open('src/pages/user/MyPlan.jsx', 'r') as f:
    content = f.read()

old_use_effect = """  const fetchPlan = async () => {
    try {
      // Assuming a generic GET /api/dashboard returns personalization that we can extract plan from,
      // but ideally we should GET /api/dashboard/plan
      const { data } = await API.get('/dashboard');
      // For now, let's just GET the plan directly from the DB
      const res = await API.get('/plans/current');
      setPlan(res.data.plan);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };"""

new_use_effect = """  const fetchPlan = async () => {
    try {
      const res = await API.get('/plans/current');
      setPlan(res.data.plan);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleApprove = async () => {
    try {
      const res = await API.post('/plans/current/approve');
      setPlan(res.data.plan);
    } catch (err) {
      console.error(err);
    }
  };"""

content = content.replace(old_use_effect, new_use_effect)

old_download = """  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      // Dummy download action
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(plan, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", "Mindwell_Personalized_Plan.json");
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      setDownloading(false);
    }, 1000);
  };"""

new_download = """  const handleDownload = () => {
    const token = localStorage.getItem('mindwell_token');
    window.open(`http://localhost:5001/api/plans/current/report?token=${token}`, '_blank');
  };"""

content = content.replace(old_download, new_download)

old_return = """  const currentDay = 1; // You'd calculate this based on created_at
  const todayTasks = plan.phases.flatMap(p => p.items).filter(i => i.day === currentDay);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end mb-10">"""

new_return = """  const currentDay = plan.status === 'ACTIVE' ? Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1 : 1;
  const todayTasks = plan.phases.flatMap(p => p.items).filter(i => i.day === currentDay);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      
      {plan.status === 'DRAFT' && (
        <div className="bg-amber-100 border border-amber-300 rounded-3xl p-6 mb-6 shadow-sm flex flex-col md:flex-row items-center justify-between">
          <div>
            <h3 className="font-bold text-amber-900 text-lg">Your Plan Draft is Ready</h3>
            <p className="text-amber-800 text-sm">Review the clinical path below. It will not become active until you approve it.</p>
          </div>
          <button onClick={handleApprove} className="mt-4 md:mt-0 px-8 py-3 bg-amber-600 text-white rounded-full font-bold hover:bg-amber-700 transition-colors whitespace-nowrap">Approve & Activate Plan</button>
        </div>
      )}
      
      <div className="flex justify-between items-end mb-10">"""

content = content.replace(old_return, new_return)

with open('src/pages/user/MyPlan.jsx', 'w') as f:
    f.write(content)
