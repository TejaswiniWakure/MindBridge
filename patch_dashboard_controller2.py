import re

with open('controllers/dashboardController.js', 'r') as f:
    content = f.read()

old_res = """    const WellnessPlan = require('../models/WellnessPlan');
    const plan = await WellnessPlan.findOne({ userId: req.user._id, status: 'ACTIVE' }).sort({ createdAt: -1 });
    let isPlanComplete = false;
    if (plan) {
      const daysSinceStart = Math.floor((new Date() - plan.createdAt) / (1000 * 60 * 60 * 24));
      if (daysSinceStart > plan.duration) isPlanComplete = true;
    }

    res.status(200).json({
      primaryDomain: p.primaryDomain,
      secondaryDomains: p.secondaryDomains,
      checkInStats: snapshot.checkInStats,
      todayPlan: snapshot.todayPlan,
      recommended: recommended,
      isPlanComplete
    });"""

new_res = """    const WellnessPlan = require('../models/WellnessPlan');
    const plan = await WellnessPlan.findOne({ userId: req.user._id, status: { $in: ['DRAFT', 'ACTIVE'] } }).sort({ createdAt: -1 });
    
    let isPlanComplete = false;
    let currentDay = 1;
    let todayPlan = [];
    let planStatus = 'NOT_FOUND';

    if (plan) {
      planStatus = plan.status;
      if (plan.status === 'ACTIVE') {
          const daysSinceStart = Math.floor((new Date() - plan.startDate) / (1000 * 60 * 60 * 24)) + 1;
          currentDay = daysSinceStart;
          if (currentDay > plan.duration) {
              isPlanComplete = true;
              plan.status = 'COMPLETED';
              plan.completedAt = new Date();
              await plan.save();
              planStatus = 'COMPLETED';
          }
      } else if (plan.status === 'DRAFT') {
          currentDay = 1;
      }
      
      if (!isPlanComplete) {
          // Extract only the current day's tasks
          todayPlan = plan.phases.flatMap(phase => phase.items).filter(item => item.day === currentDay);
      }
    }

    res.status(200).json({
      primaryDomain: p.primaryDomain,
      secondaryDomains: p.secondaryDomains,
      checkInStats: snapshot.checkInStats,
      todayPlan,
      currentDay,
      planStatus,
      planDuration: plan ? plan.duration : 15,
      recommended: recommended,
      isPlanComplete
    });"""

content = content.replace(old_res, new_res)

with open('controllers/dashboardController.js', 'w') as f:
    f.write(content)
