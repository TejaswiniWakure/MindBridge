import re

with open('controllers/onboardingController.js', 'r') as f:
    content = f.read()

old_logic = """exports.updateDiscovery = async (req, res) => {
  try {
    const { answers } = req.body; // Expect array of { questionId, response, responseValue }
    
    // Clear old discovery answers for this user
    await WellnessDiscovery.deleteMany({ userId: req.user.id });

    if (answers && answers.length > 0) {
      const records = answers.map(a => ({
        userId: req.user.id,
        questionId: a.questionId,
        response: a.response,
        responseValue: a.responseValue
      }));
      await WellnessDiscovery.insertMany(records);
    }

    await User.findByIdAndUpdate(req.user.id, { discoveryCompleted: true });

    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

new_logic = """exports.updateDiscovery = async (req, res) => {
  try {
    const { answers, partial, isComplete } = req.body;
    
    // Delete only the incoming questions to upsert them properly without clearing everything
    if (answers && answers.length > 0) {
      const qIds = answers.map(a => a.questionId);
      await WellnessDiscovery.deleteMany({ userId: req.user.id, questionId: { $in: qIds } });
      
      const records = answers.map(a => ({
        userId: req.user.id,
        questionId: a.questionId,
        response: a.response,
        responseValue: a.responseValue
      }));
      await WellnessDiscovery.insertMany(records);
    }

    if (isComplete) {
       await User.findByIdAndUpdate(req.user.id, { discoveryCompleted: true });
    }

    res.json({ success: true });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

content = content.replace(old_logic, new_logic)

with open('controllers/onboardingController.js', 'w') as f:
    f.write(content)
