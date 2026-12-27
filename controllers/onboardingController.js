const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const WellnessDiscovery = require('../models/WellnessDiscovery');

exports.updateProfile = async (req, res) => {
  try {
    const { preferredName, dateOfBirth, mobileNumber, gender, name } = req.body;
    let computedAge;
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (isNaN(dob.getTime())) {
        return res.status(400).json({ success: false, message: 'Please enter a valid date of birth.' });
      }
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      if (age < 10) {
        return res.status(400).json({ success: false, message: 'Mindwell is available for ages 10 and above.' });
      }
      computedAge = age;
    }

    let profile = await UserProfile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = new UserProfile({ userId: req.user.id });
    }
    if (preferredName) profile.preferredName = preferredName;
    if (dateOfBirth) profile.dateOfBirth = dateOfBirth;
    if (mobileNumber) profile.mobileNumber = mobileNumber;
    if (gender) profile.gender = gender;
    await profile.save();

    const userUpdates = { profileCompleted: true };
    if (name) userUpdates.name = name;
    if (preferredName) userUpdates.preferredName = preferredName;
    if (dateOfBirth) userUpdates.dateOfBirth = dateOfBirth;
    if (computedAge !== undefined) userUpdates.age = computedAge;
    await User.findByIdAndUpdate(req.user.id, userUpdates);

    res.json({ success: true, profile });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getProfile = async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ userId: req.user.id });
    res.json({ success: true, profile });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateDiscovery = async (req, res) => {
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
};

exports.getDiscovery = async (req, res) => {
  try {
    const discoveries = await WellnessDiscovery.find({ userId: req.user.id });
    res.json({ success: true, discoveries });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateGoals = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, { goals: req.body.goals, goalsCompleted: true }, { new: true });
    res.json({ success: true, user });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getStatus = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ 
    success: true, 
    status: user.onboardingStatus,
    profileCompleted: user.profileCompleted,
    goalsCompleted: user.goalsCompleted,
    discoveryCompleted: user.discoveryCompleted,
    safetyCheckCompleted: user.safetyCheckCompleted,
    assessmentCompleted: user.assessmentCompleted
  });
};

exports.complete = async (req, res) => {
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
};
