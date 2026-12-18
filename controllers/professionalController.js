const User = require('../models/User');

exports.getProfessionals = async (req, res) => {
  try {
    const pros = await User.find({ role: 'therapist', 'subscription.status': 'active', 'therapistProfile.isCompleted': true }).select('name role therapistProfile');
    res.json({ success: true, professionals: pros });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
