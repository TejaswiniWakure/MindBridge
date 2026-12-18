const CheckIn = require('../models/CheckIn');
const AssessmentResult = require('../models/AssessmentResult');
const WellnessPlan = require('../models/WellnessPlan');
const { startOfDay, subDays } = require('date-fns');

/**
 * Aggregates all progress metrics strictly from MongoDB stored data.
 */
exports.generateProgressSnapshot = async (userId) => {
  const thirtyDaysAgo = subDays(new Date(), 30);
  const sevenDaysAgo = subDays(new Date(), 7);

  // 1. Fetch recent check-ins
  const checkIns = await CheckIn.find({ 
    userId, 
    createdAt: { $gte: thirtyDaysAgo } 
  }).sort({ createdAt: 1 });

  // Calculate 7-day averages vs previous 7-day averages for trends
  let current7Day = { mood: 0, stress: 0, sleep: 0, energy: 0, count: 0 };
  
  checkIns.forEach(c => {
    if (new Date(c.createdAt) >= sevenDaysAgo) {
      current7Day.mood += c.mood;
      current7Day.stress += c.stress;
      current7Day.sleep += c.sleep;
      current7Day.energy += c.energy;
      current7Day.count++;
    }
  });

  const getAverages = (data) => {
    if (data.count === 0) return { mood: 0, stress: 0, sleep: 0, energy: 0 };
    return {
      mood: parseFloat((data.mood / data.count).toFixed(1)),
      stress: parseFloat((data.stress / data.count).toFixed(1)),
      sleep: parseFloat((data.sleep / data.count).toFixed(1)),
      energy: parseFloat((data.energy / data.count).toFixed(1)),
    };
  };

  const avg7Day = getAverages(current7Day);

  // Generate trend arrows
  const checkInStats = {
    mood: { current: avg7Day.mood || '-', trend: avg7Day.mood ? 'stable' : '-' },
    stress: { current: avg7Day.stress || '-', trend: avg7Day.stress ? 'stable' : '-' },
    sleep: { current: avg7Day.sleep || '-', trend: avg7Day.sleep ? 'stable' : '-' },
    energy: { current: avg7Day.energy || '-', trend: avg7Day.energy ? 'stable' : '-' }
  };

  // 2. Fetch Assessments history
  const assessments = await AssessmentResult.find({ user: userId }).sort({ createdAt: -1 });

  // 3. Fetch current active plan
  const activePlan = await WellnessPlan.findOne({ userId, status: 'ACTIVE' });
  let todayPlan = [];
  
  if (activePlan) {
    // Determine current day of plan
    const daysSinceStart = Math.floor((Date.now() - new Date(activePlan.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const currentPhase = activePlan.phases.find(p => daysSinceStart >= p.startDay && daysSinceStart <= p.endDay);
    
    if (currentPhase) {
      todayPlan = currentPhase.items.filter(i => i.day === daysSinceStart);
    }
  }

  return {
    checkInStats,
    assessmentHistory: assessments,
    todayPlan
  };
};
