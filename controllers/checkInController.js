const CheckIn = require('../models/CheckIn');

exports.createCheckIn = async (req, res) => {
  try {
    const { mood, stress, energy, sleep, note } = req.body;
    const checkIn = await CheckIn.create({
      user: req.user.id,
      scores: { mood, stress, energy, sleep },
      note
    });
    res.json({ success: true, checkIn });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getCheckIns = async (req, res) => {
  try {
    const checkIns = await CheckIn.find({ user: req.user.id }).sort({ createdAt: 1 });
    res.json({ success: true, checkIns });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
