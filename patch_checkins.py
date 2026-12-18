import re

with open('src/pages/user/CheckIns.jsx', 'r') as f:
    content = f.read()

old_use_effect = """  useEffect(() => {
    // In production, fetch actual check-in history here
    // For now, simulate past 7 days of data
    const mockHistory = Array.from({ length: 7 }).map((_, i) => ({
      date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
      mood: Math.floor(Math.random() * 3) + 2,
      stress: Math.floor(Math.random() * 3) + 2,
      energy: Math.floor(Math.random() * 3) + 2,
      sleep: Math.floor(Math.random() * 3) + 2,
    }));
    setHistory(mockHistory);
  }, []);"""

new_use_effect = """  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data: resData } = await API.get('/check-ins');
        if (resData.checkIns && resData.checkIns.length > 0) {
          const formatted = resData.checkIns.map(c => ({
            date: new Date(c.createdAt).toLocaleDateString('en-US', { weekday: 'short' }),
            mood: c.scores.mood,
            stress: c.scores.stress,
            energy: c.scores.energy,
            sleep: c.scores.sleep
          }));
          setHistory(formatted);
        } else {
          setHistory([]);
        }
      } catch (err) {
        console.error('Failed to load check-ins', err);
      }
    };
    fetchHistory();
  }, []);"""

content = content.replace(old_use_effect, new_use_effect)

old_submit = """      // API call to save CheckIn
      // await API.post('/check-ins', data);
      showToast('Check-in saved successfully', 'success');
      
      // Optimistically update chart
      setHistory(prev => [...prev.slice(1), { 
        date: 'Today', 
        ...data 
      }]);"""

new_submit = """      await API.post('/check-ins', data);
      showToast('Check-in saved successfully', 'success');
      
      setHistory(prev => [...prev, { 
        date: 'Today', 
        ...data 
      }]);"""

content = content.replace(old_submit, new_submit)

with open('src/pages/user/CheckIns.jsx', 'w') as f:
    f.write(content)
