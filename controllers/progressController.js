const WellnessPlan = require('../models/WellnessPlan');

exports.summary = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ 
      userId: req.user.id, 
      status: { $in: ['ACTIVE', 'COMPLETED'] } 
    }).sort({ createdAt: -1 });
    
    if (!plan) {
      return res.json({ success: true, hasPlan: false });
    }

    const allItems = plan.phases.flatMap(p => p.items);
    const totalActivities = allItems.length;
    const completedActivities = allItems.filter(i => i.completed).length;
    const overallProgress = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

    // Daily Completion Chart Data
    let dailyCompletion = [];
    let currentDay = plan.status === 'COMPLETED' ? plan.duration : 
        (plan.startDate ? Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1 : 1);
    
    if (isNaN(currentDay) || currentDay < 1) currentDay = 1;
    if (currentDay > plan.duration) currentDay = plan.duration;

    // Group items by day
    for (let d = 1; d <= currentDay; d++) {
        const dayItems = allItems.filter(i => i.day === d);
        if (dayItems.length > 0) {
            const dayCompleted = dayItems.filter(i => i.completed).length;
            dailyCompletion.push({
                day: d,
                percent: Math.round((dayCompleted / dayItems.length) * 100),
                completed: dayCompleted,
                total: dayItems.length
            });
        } else {
            dailyCompletion.push({ day: d, percent: 0, completed: 0, total: 0 });
        }
    }

    // Phase Progress
    const phases = plan.phases.map(p => {
        const pTotal = p.items.length;
        const pComp = p.items.filter(i => i.completed).length;
        let status = 'not started';
        if (currentDay > p.endDay) status = 'completed';
        else if (currentDay >= p.startDay && currentDay <= p.endDay) status = 'in progress';

        return {
            title: p.title,
            startDay: p.startDay,
            endDay: p.endDay,
            percent: pTotal > 0 ? Math.round((pComp / pTotal) * 100) : 0,
            status
        };
    });

    res.json({
        success: true,
        hasPlan: true,
        totalActivities,
        completedActivities,
        overallProgress,
        dailyCompletion,
        phases,
        planDuration: plan.duration
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
