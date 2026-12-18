import re

with open('controllers/dashboardController.js', 'r') as f:
    content = f.read()

old_res = """    res.status(200).json({
      primaryDomain: p.primaryDomain,
      secondaryDomains: p.secondaryDomains,
      checkInStats: snapshot.checkInStats,
      todayPlan: snapshot.todayPlan,
      recommended: recommended
    });"""

new_res = """    const WellnessPlan = require('../models/WellnessPlan');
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

content = content.replace(old_res, new_res)

with open('controllers/dashboardController.js', 'w') as f:
    f.write(content)
