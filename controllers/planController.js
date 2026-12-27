const WellnessPlan = require('../models/WellnessPlan');
const AssessmentResult = require('../models/AssessmentResult');
const UserPersonalization = require('../models/UserPersonalization');
const personalizationService = require('../services/personalization.service');
const wellnessPlanService = require('../services/wellnessPlan.service');
const reportService = require('../services/wellnessPlanReport.service');

exports.getCurrent = async (req, res) => {
  try {
    let plan = await WellnessPlan.findOne({
      userId: req.user.id,
      status: { $in: ['DRAFT', 'ACTIVE', 'COMPLETED'] }
    }).populate('generatedFrom.assessmentResults').sort({ createdAt: -1 });

    // Auto-generate personalized plan if user has assessments but no plan yet
    if (!plan) {
      const hasResults = await AssessmentResult.countDocuments({
        $or: [{ user: req.user.id }, { userId: req.user.id }]
      });
      if (hasResults > 0) {
        const personalization = await personalizationService.generatePersonalization(req.user.id);
        plan = await wellnessPlanService.generatePlan(personalization);
      }
    }

    if (!plan) return res.json({ success: true, plan: null });

    let currentDay = 1;
    if (plan.status === 'ACTIVE' || plan.status === 'COMPLETED') {
      const baseDate = plan.startDate ? new Date(plan.startDate) : new Date(plan.createdAt);
      currentDay = Math.floor((Date.now() - baseDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    }

    if (isNaN(currentDay) || currentDay < 1) currentDay = 1;
    if (currentDay > plan.duration) {
      currentDay = plan.duration;
      if (plan.status === 'ACTIVE') {
        plan.status = 'COMPLETED';
        plan.completedAt = new Date().toISOString();
        await plan.save();
      }
    }

    const allItems = (plan.phases || []).flatMap((p) => p.items || []);
    const totalActivities = allItems.length;
    const totalCompleted = allItems.filter((i) => i.completed).length;
    const progressPercentage = totalActivities > 0 ? Math.round((totalCompleted / totalActivities) * 100) : 0;

    const todayItems = allItems.filter((i) => i.day === currentDay);
    const upcomingItems = allItems.filter((i) => i.day === currentDay + 1);

    let currentPhase = plan.phases?.[0] || null;
    for (const phase of plan.phases || []) {
      if (currentDay >= phase.startDay && currentDay <= phase.endDay) {
        currentPhase = phase;
        break;
      }
    }

    const assessmentResults = await AssessmentResult.find({
      $or: [{ user: req.user.id }, { userId: req.user.id }]
    }).sort({ completedAt: -1, createdAt: -1 });
    const assessmentIds = [...new Set(assessmentResults.map((r) => r.assessmentId).filter(Boolean))];
    const personalization = await UserPersonalization.findOne({ userId: req.user.id });

    res.json({
      success: true,
      plan,
      currentDay,
      currentPhase,
      todayItems,
      upcomingItems,
      totalActivities,
      totalCompleted,
      progressPercentage,
      assessmentIds,
      primaryDomain: plan.primaryDomain || personalization?.primaryDomain || 'general_wellbeing',
      secondaryDomains: plan.secondaryDomains || personalization?.secondaryDomains || [],
      userGoals: req.user.goals || []
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.approvePlan = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ userId: req.user.id, status: 'DRAFT' }).sort({ createdAt: -1 });
    if (!plan) return res.status(404).json({ success: false, message: 'No draft plan found' });

    plan.status = 'ACTIVE';
    plan.approvedAt = new Date().toISOString();
    plan.startDate = new Date().toISOString();
    plan.endDate = new Date(Date.now() + (plan.duration || 15) * 24 * 60 * 60 * 1000).toISOString();
    await plan.save();

    res.json({ success: true, plan });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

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
    const plan = await WellnessPlan.findOne({ userId: req.user.id, status: { $in: ['ACTIVE', 'COMPLETED'] } }).sort({ createdAt: -1 });
    if (!plan) return res.status(404).json({ success: false, message: 'No active plan' });

    let taskFound = false;
    let newState = false;
    for (const phase of plan.phases || []) {
      for (const item of phase.items || []) {
        if (String(item._id) === String(taskId)) {
          item.completed = !item.completed;
          item.completedAt = item.completed ? new Date().toISOString() : null;
          newState = item.completed;
          taskFound = true;
          break;
        }
      }
      if (taskFound) break;
    }

    if (!taskFound) return res.status(404).json({ success: false, message: 'Task not found' });
    await plan.save();

    const allItems = (plan.phases || []).flatMap((p) => p.items || []);
    const totalCompleted = allItems.filter((i) => i.completed).length;

    res.json({
      success: true,
      completed: newState,
      totalCompleted,
      totalActivities: allItems.length
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
