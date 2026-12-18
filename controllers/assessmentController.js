const Assessment = require('../models/Assessment');
const AssessmentResult = require('../models/AssessmentResult');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const AssessmentResponse = require('../models/AssessmentResponse');
const CrisisEvent = require('../models/CrisisEvent');
const assessmentService = require('../services/assessmentService');
const personalizationService = require('../services/personalization.service');
const wellnessPlanService = require('../services/wellnessPlan.service');
const User = require('../models/User');

exports.getRecommended = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    let assigned = user.assignedAssessments || [];
    if (assigned.length === 0) {
      // Dummy recommendation logic based on goals or just generic if empty
      assigned = ['PHQ-9', 'GAD-7']; 
      user.assignedAssessments = assigned;
      await user.save();
    }
    
    const assessments = await Assessment.find({ assessmentId: { $in: assigned } });
    
    const attempts = await AssessmentAttempt.find({ userId: req.user.id });
    
    // Merge status
    const recommended = assessments.map(a => {
      const attempt = attempts.find(at => at.assessmentId === a.assessmentId);
      return {
        id: a.assessmentId,
        name: a.name,
        desc: a.description,
        status: attempt ? attempt.status : 'NOT_STARTED',
        attemptId: attempt ? attempt._id : null
      };
    });

    res.json({ success: true, recommended });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.startAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    
    let attempt = await AssessmentAttempt.findOne({ userId: req.user.id, assessmentId });
    if (!attempt) {
       // Validate exact counts
       let total = 9;
       if (assessmentId === 'GAD-7') total = 7;
       if (assessmentId === 'PSS-10') total = 10;
       if (assessmentId === 'ISI') total = 15;
       if (assessmentId === 'WHO-5') total = 5;

       const def = await Assessment.findOne({ assessmentId });
       let qIds = def.questions.filter(q => q.type === 'validated_core').map(q => (q._id || q.id).toString());
       
       if (qIds.length > total) qIds = qIds.slice(0, total);

       attempt = await AssessmentAttempt.create({
         userId: req.user.id,
         assessmentId,
         totalQuestions: total,
         currentQuestionIndex: 0,
         selectedQuestionIds: qIds,
         status: 'IN_PROGRESS',
         startedAt: new Date()
       });
    }

    res.json({ success: true, attemptId: attempt._id });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getAttempt = async (req, res) => {
  try {
    const attempt = await AssessmentAttempt.findOne({ _id: req.params.attemptId, userId: req.user.id });
    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found' });
    
    const def = await Assessment.findOne({ assessmentId: attempt.assessmentId }).lean();
    const questions = def.questions.filter(q => attempt.selectedQuestionIds.includes((q._id || q.id).toString())).map(q => ({ ...q, id: (q._id || q.id).toString() }));
    
    const responses = await AssessmentResponse.find({ attemptId: attempt._id });
    
    res.json({ success: true, attempt, questions, responses });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.saveResponse = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { questionId, response, scoreValue, currentQuestionIndex } = req.body;

    const attempt = await AssessmentAttempt.findOne({ _id: attemptId, userId: req.user.id });
    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found' });

    let ans = await AssessmentResponse.findOne({ attemptId, questionId });
    if (!ans) {
      ans = new AssessmentResponse({ userId: req.user.id, assessmentId: attempt.assessmentId, attemptId, questionId });
    }
    ans.response = response;
    ans.scoreValue = scoreValue;
    await ans.save();

    attempt.currentQuestionIndex = currentQuestionIndex;
    await attempt.save();

    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.submitAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const attempt = await AssessmentAttempt.findOne({ _id: attemptId, userId: req.user.id });
    
    if (!attempt) return res.status(404).json({ success: false, message: 'Attempt not found' });

    attempt.status = 'SUBMITTED';
    attempt.submittedAt = new Date();
    await attempt.save();

    const responses = await AssessmentResponse.find({ attemptId });
    const def = await Assessment.findOne({ assessmentId: attempt.assessmentId });
    
    const totalScore = responses.reduce((acc, r) => acc + (r.scoreValue || 0), 0);
    const { riskLevel, severity } = assessmentService.evaluateRisk(def, totalScore, responses);

    await AssessmentResult.create({
      user: req.user.id,
      assessmentId: attempt.assessmentId,
      responses: responses.map(r => ({ questionId: r.questionId, response: r.response, scoreValue: r.scoreValue })),
      totalScore,
      maxScore: def.maxScore,
      severity,
      riskLevel,
      completedAt: new Date()
    });

    const user = await User.findById(req.user.id);
    if (!user.completedAssessments.includes(attempt.assessmentId)) {
        user.completedAssessments.push(attempt.assessmentId);
        await user.save();
    }

    // Determine next
    let nextAssessment = null;
    let isFinished = true;
    for (const ass of user.assignedAssessments) {
        if (!user.completedAssessments.includes(ass)) {
            nextAssessment = ass;
            isFinished = false;
            break;
        }
    }

    res.json({ success: true, nextAssessment, isFinished });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.generateSnapshot = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const personalization = await personalizationService.generatePersonalization(req.user.id);
        await wellnessPlanService.generatePlan(personalization);
        
        user.onboardingStatus = 'COMPLETED';
        user.assessmentCompleted = true;
        user.personalizationCompleted = true;
        user.wellnessPlanGenerated = true;
        await user.save();
        
        res.json({ success: true, personalization });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
}

exports.getResults = async (req, res) => {
    try {
        const AssessmentResult = require('../models/AssessmentResult');
        const results = await AssessmentResult.find({ user: req.user.id }).sort({ completedAt: -1 });
        
        // Group by assessmentId, keeping only the most recent one for the snapshot
        const latest = {};
        for (const r of results) {
            if (!latest[r.assessmentId]) latest[r.assessmentId] = r;
        }
        
        res.json({ success: true, results: Object.values(latest) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
