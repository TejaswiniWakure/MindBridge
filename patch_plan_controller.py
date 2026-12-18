import re

with open('controllers/planController.js', 'r') as f:
    content = f.read()

old_get_current = """exports.getCurrent = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ userId: req.user.id, status: 'ACTIVE' }).sort({ createdAt: -1 });
    res.json({ success: true, plan });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

new_get_current = """exports.getCurrent = async (req, res) => {
  try {
    // Return DRAFT or ACTIVE plan
    const plan = await WellnessPlan.findOne({ 
      userId: req.user.id, 
      status: { $in: ['DRAFT', 'ACTIVE'] } 
    }).sort({ createdAt: -1 });
    res.json({ success: true, plan });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.approvePlan = async (req, res) => {
  try {
    const plan = await WellnessPlan.findOne({ userId: req.user.id, status: 'DRAFT' }).sort({ createdAt: -1 });
    if (!plan) return res.status(404).json({ success: false, message: 'No draft plan found' });
    
    plan.status = 'ACTIVE';
    plan.approvedAt = new Date();
    plan.startDate = new Date();
    plan.endDate = new Date(Date.now() + plan.duration * 24 * 60 * 60 * 1000);
    await plan.save();
    
    res.json({ success: true, plan });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};"""

content = content.replace(old_get_current, new_get_current)

with open('controllers/planController.js', 'w') as f:
    f.write(content)
