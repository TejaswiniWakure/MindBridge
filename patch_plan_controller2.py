import re

with open('controllers/planController.js', 'r') as f:
    content = f.read()

new_func = """const reportService = require('../services/wellnessPlanReport.service');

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
"""

content = content + "\n" + new_func

with open('controllers/planController.js', 'w') as f:
    f.write(content)
