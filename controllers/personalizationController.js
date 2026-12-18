const UserPersonalization = require('../models/UserPersonalization');

exports.getCurrentPersonalization = async (req, res) => {
  try {
    const p = await UserPersonalization.findOne({ userId: req.user._id });
    
    if (!p) {
      // If none exists, return a true empty state as requested by the user
      return res.status(200).json({
        primaryDomain: 'general_wellbeing',
        secondaryDomains: [],
        checkInStats: {
          stress: { current: 0, trend: '-' },
          sleep: { current: 0, trend: '-' },
          energy: { current: 0, trend: '-' },
          mood: { current: 0, trend: '-' },
          anxiety: { current: 0, trend: '-' }
        },
        todayPlan: [],
        recommended: []
      });
    }

    // In a real flow, we'd calculate todayPlan and checkInStats dynamically here
    res.status(200).json({
      primaryDomain: p.primaryDomain,
      secondaryDomains: p.secondaryDomains,
      checkInStats: {
        stress: { current: 0, trend: '-' },
        sleep: { current: 0, trend: '-' },
        energy: { current: 0, trend: '-' },
        mood: { current: 0, trend: '-' },
        anxiety: { current: 0, trend: '-' }
      },
      todayPlan: [],
      recommended: []
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching personalization' });
  }
};
