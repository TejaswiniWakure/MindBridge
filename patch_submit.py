import re

with open('controllers/assessmentController.js', 'r') as f:
    content = f.read()

new_submit = """exports.submit = async (req, res) => {
  try {
    const { assessmentId, responses } = req.body;
    const def = await Assessment.findOne({ assessmentId });
    if (!def) throw new Error(`Assessment ${assessmentId} not found`);

    const totalScore = assessmentService.scoreAssessment(def, responses);
    const { riskLevel, severity } = assessmentService.evaluateRisk(def, totalScore, responses);
    
    if (riskLevel === 'high') {
      await CrisisEvent.create({ user: req.user.id, triggerSource: 'assessment', riskLevel, triggerDetails: `High score on ${assessmentId}` });
    }
    
    const result = await AssessmentResult.create({
      user: req.user.id, assessmentId, responses, totalScore, maxScore: def.maxScore, severity, riskLevel, completedAt: new Date()
    });
    
    // Check queue
    const user = await User.findById(req.user.id);
    if (!user.completedAssessments) user.completedAssessments = [];
    if (!user.completedAssessments.includes(assessmentId)) {
        user.completedAssessments.push(assessmentId);
    }

    let nextAssessment = null;
    let isFinished = true;

    if (user.assignedAssessments && user.assignedAssessments.length > 0) {
        for (const ass of user.assignedAssessments) {
            if (!user.completedAssessments.includes(ass)) {
                nextAssessment = ass;
                isFinished = false;
                break;
            }
        }
    }

    if (isFinished && user.onboardingStatus !== 'COMPLETED') {
        const personalization = await personalizationService.generatePersonalization(req.user.id);
        await wellnessPlanService.generatePlan(personalization);
        
        user.onboardingStatus = 'COMPLETED';
        user.assessmentCompleted = true;
        user.personalizationCompleted = true;
        user.wellnessPlanGenerated = true;
    }
    
    await user.save();

    res.json({ success: true, result, nextAssessment, isFinished });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

regex = r'exports\.submit = async \(req, res\) => \{.*?res\.status\(400\)\.json\(\{ success: false, message: err\.message \}\);\s*\}'
content = re.sub(regex, new_submit, content, flags=re.DOTALL)

with open('controllers/assessmentController.js', 'w') as f:
    f.write(content)
