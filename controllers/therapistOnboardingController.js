const User = require('../models/User');

exports.setupProfile = async (req, res) => {
  try {
    const { bio, specialties, hourlyRate, yearsExperience, qualifications, sessionType, sessionDuration } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user || user.role !== 'therapist') {
      return res.status(403).json({ success: false, message: 'Only therapist accounts can set up a profile.' });
    }
    
    user.therapistProfile = {
      bio,
      specialties: specialties || [],
      hourlyRate: Number(hourlyRate),
      yearsExperience: Number(yearsExperience),
      isCompleted: true,
      verificationStatus: 'PENDING_APPROVAL', // New field logic
      qualifications,
      sessionType,
      sessionDuration
    };
    
    await user.save();
    console.log(`PROFILE: ${user.name} (${user.email}) submitted application`);
    res.json({ success: true, therapistProfile: user.therapistProfile });
  } catch (err) {
    console.error('PROFILE ERROR:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
