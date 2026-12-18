const WellnessPlan = require('../models/WellnessPlan');

exports.getCurrent = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ 
      userId: req.user.id, 
      status: { $in: ['DRAFT', 'ACTIVE', 'COMPLETED'] } 
    }).populate('generatedFrom.assessmentResults').sort({ createdAt: -1 });
    
    if (!plan) return res.json({ success: true, plan: null });

    let currentDay = 1;
    if (plan.status === 'ACTIVE' || plan.status === 'COMPLETED') {
      if (plan.startDate) {
        currentDay = Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1;
      } else {
        currentDay = Math.floor((new Date() - new Date(plan.createdAt)) / (1000 * 60 * 60 * 24)) + 1;
      }
    }
    
    if (isNaN(currentDay) || currentDay < 1) currentDay = 1;
    if (currentDay > plan.duration) {
       currentDay = plan.duration;
       if (plan.status === 'ACTIVE') {
           plan.status = 'COMPLETED';
           plan.completedAt = new Date();
           await plan.save();
       }
    }

    const allItems = plan.phases.flatMap(p => p.items);
    const totalActivities = allItems.length;
    const totalCompleted = allItems.filter(i => i.completed).length;
    const progressPercentage = totalActivities > 0 ? Math.round((totalCompleted / totalActivities) * 100) : 0;
    
    const todayItems = allItems.filter(i => i.day === currentDay);
    const upcomingItems = allItems.filter(i => i.day === currentDay + 1);
    
    let currentPhase = plan.phases[0];
    for (const phase of plan.phases) {
        if (currentDay >= phase.startDay && currentDay <= phase.endDay) {
            currentPhase = phase;
            break;
        }
    }

    res.json({ 
      success: true, 
      plan, 
      currentDay,
      currentPhase,
      todayItems,
      upcomingItems,
      totalActivities,
      totalCompleted,
      progressPercentage
    });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.approvePlan = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ userId: req.user.id, status: 'DRAFT' }).sort({ createdAt: -1 });
    if (!plan) return res.status(404).json({ success: false, message: 'No draft plan found' });
    
    plan.status = 'ACTIVE';
    plan.approvedAt = new Date();
    plan.startDate = new Date();
    plan.endDate = new Date(Date.now() + plan.duration * 24 * 60 * 60 * 1000);
    await plan.save();
    
    res.json({ success: true, plan });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

const reportService = require('../services/wellnessPlanReport.service');

exports.getReport = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ 
      userId: req.user.id, 
      status: { $in: ['DRAFT', 'ACTIVE', 'COMPLETED'] } 
    }).sort({ createdAt: -1 });
    
    if (!plan) return res.status(404).json({ success: false, message: 'No plan found' });
    
    reportService.generatePDF(plan, req.user, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.markTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const plan = await WellnessPlan.findOne({ userId: req.user.id, status: 'ACTIVE' });
    if (!plan) return res.status(404).json({ success: false, message: 'No active plan' });
    
    let taskFound = false;
    for (const phase of plan.phases) {
       for (const item of phase.items) {
          if (item._id.toString() === taskId) {
             item.completed = !item.completed;
             item.completedAt = item.completed ? new Date() : null;
             taskFound = true;
             break;
          }
       }
       if (taskFound) break;
    }
    
    if (!taskFound) return res.status(404).json({ success: false, message: 'Task not found' });
    await plan.save();
    
    res.json({ success: true, message: 'Task updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
