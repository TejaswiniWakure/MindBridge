import re

with open('controllers/onboardingController.js', 'r') as f:
    content = f.read()

old_complete = """exports.complete = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, { onboardingStatus: 'ASSESSMENT_PENDING' }, { new: true });
    res.json({ success: true, user });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

new_complete = """exports.complete = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const WellnessDiscovery = require('../models/WellnessDiscovery');
    const discoveries = await WellnessDiscovery.find({ userId: req.user.id });
    
    const answers = {};
    discoveries.forEach(d => { answers[d.questionId] = d.response; });
    
    const assigned = [];
    const goals = answers['goals'] || [];
    const q2 = answers['q2'] || [];
    const q3 = answers['q3'] || '';
    const q4 = answers['q4'] || '';
    const q5 = answers['q5'] || '';
    const q6 = answers['q6'] || '';
    
    if (goals.includes('Mood') || q2.includes('Feeling low') || q6.includes('Yes, noticeable changes')) assigned.push('PHQ-9');
    if (goals.includes('Anxiety') || q2.includes('Easily worried') || q5.includes('moderate') || q5.includes('great')) assigned.push('GAD-7');
    if (goals.includes('Stress') || q3 === 'Often' || q3 === 'Almost every day') assigned.push('PSS-10');
    if (goals.includes('Sleep') || q4.includes('Often difficult') || q4 === 'Very poor') assigned.push('ISI');
    
    if (assigned.length === 0) assigned.push('WHO-5');
    
    const uniqueAssigned = [...new Set(assigned)];
    
    user.assignedAssessments = uniqueAssigned;
    user.onboardingStatus = 'ASSESSMENT_PENDING';
    await user.save();
    
    res.json({ success: true, user });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

content = content.replace(old_complete, new_complete)

with open('controllers/onboardingController.js', 'w') as f:
    f.write(content)
