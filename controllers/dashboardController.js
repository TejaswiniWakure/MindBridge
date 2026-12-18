const { generateProgressSnapshot } = require('../services/progress.service');
const UserPersonalization = require('../models/UserPersonalization');
const Resource = require('../models/Resource');

exports.getUnifiedDashboard = async (req, res) => {
  try {
    const p = await UserPersonalization.findOne({ userId: req.user._id });
    
    if (!p) {
      return res.status(200).json({
        primaryDomain: 'general_wellbeing',
        secondaryDomains: [],
        checkInStats: {
          stress: { current: 0, trend: '-' },
          sleep: { current: 0, trend: '-' },
          energy: { current: 0, trend: '-' },
          mood: { current: 0, trend: '-' },
        },
        todayPlan: [],
        recommended: []
      });
    }

    // Use Progress Engine to get real metrics and active plan items
    const snapshot = await generateProgressSnapshot(req.user._id);

    // Fetch Recommended Resources strictly based on the primary domain
    const recommended = await Resource.find({ 
      domains: p.primaryDomain, 
      active: true 
    }).limit(4);

    const WellnessPlan = require('../models/WellnessPlan');
    const plan = await WellnessPlan.findOne({ userId: req.user._id, status: { $in: ['DRAFT', 'ACTIVE'] } }).sort({ createdAt: -1 });
    
    let isPlanComplete = false;
    let currentDay = 1;
    let todayPlan = [];
    let planStatus = 'NOT_FOUND';

    if (plan) {
      planStatus = plan.status;
      if (plan.status === 'ACTIVE') {
          let daysSinceStart = 1;
          if (plan.startDate) {
              daysSinceStart = Math.floor((new Date() - new Date(plan.startDate)) / (1000 * 60 * 60 * 24)) + 1;
          } else {
              daysSinceStart = Math.floor((new Date() - new Date(plan.createdAt)) / (1000 * 60 * 60 * 24)) + 1;
          }
          if (isNaN(daysSinceStart) || daysSinceStart < 1) daysSinceStart = 1;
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
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error generating dashboard' });
  }
};
