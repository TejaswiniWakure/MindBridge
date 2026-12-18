const TherapistProfile = require('../models/TherapistProfile');
const TherapistDocument = require('../models/TherapistDocument');
const User = require('../models/User');

exports.getPendingTherapists = async (req, res) => {
  try {
    // 1. Legacy TherapistProfile records in ADMIN_REVIEW
    const profiles = await TherapistProfile.find({ 
      verificationStatus: 'ADMIN_REVIEW' 
    }).populate('user', 'name email createdAt');

    const populatedProfiles = await Promise.all(profiles.map(async (profile) => {
      const documents = await TherapistDocument.find({ therapistId: profile.user._id });
      return {
        ...profile.toObject(),
        documents
      };
    }));

    // 2. Therapists who submitted /therapist/onboarding (stored on User.therapistProfile)
    const pendingUsers = await User.find({
      role: 'therapist',
      'therapistProfile.isCompleted': true,
      'therapistProfile.verificationStatus': 'PENDING_APPROVAL'
    }).select('name email createdAt therapistProfile');

    const mappedUsers = pendingUsers.map((u) => ({
      _id: u._id,
      user: { _id: u._id, name: u.name, email: u.email, createdAt: u.createdAt },
      professionalTitle: u.therapistProfile?.qualifications || 'Therapist',
      qualification: u.email,
      yearsOfExperience: u.therapistProfile?.yearsExperience ?? 0,
      sessionType: u.therapistProfile?.sessionType || 'Video',
      sessionDuration: u.therapistProfile?.sessionDuration || '45 mins',
      charges: u.therapistProfile?.hourlyRate ?? 0,
      specializations: u.therapistProfile?.specialties || [],
      bio: u.therapistProfile?.bio || '',
      documents: []
    }));

    res.status(200).json({ pending: [...mappedUsers, ...populatedProfiles] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pending applications' });
  }
};

exports.updateTherapistStatus = async (req, res) => {
  try {
    const id = req.params.id || req.params.profileId;
    const { status, notes } = req.body;

    const profile = await TherapistProfile.findById(id);
    if (profile) {
      profile.verificationStatus = status;
      profile.adminNotes = notes || '';
      profile.reviewedBy = req.user._id;
      profile.reviewedAt = Date.now();

      if (status === 'APPROVED') {
        profile.approvedAt = Date.now();
        profile.subscriptionStatus = 'SUBSCRIPTION_REQUIRED';
      }

      await profile.save();
      return res.status(200).json({ message: `Profile status updated to ${status}`, profile });
    }

    // Handle User.therapistProfile submissions from /therapist/onboarding
    const therapistUser = await User.findById(id);
    if (!therapistUser || therapistUser.role !== 'therapist') {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const mappedStatus = status === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    therapistUser.therapistProfile.verificationStatus = mappedStatus;
    if (status === 'APPROVED') {
      therapistUser.subscription = {
        plan: therapistUser.subscription?.plan === 'none' ? 'basic' : (therapistUser.subscription?.plan || 'basic'),
        status: 'active'
      };
    }

    await therapistUser.save();
    res.status(200).json({ message: `Therapist status updated to ${mappedStatus}`, user: therapistUser });
  } catch (error) {
    res.status(500).json({ message: 'Error updating application status' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalTherapists, pendingUserTherapists, pendingLegacyProfiles] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'therapist', 'therapistProfile.verificationStatus': 'APPROVED' }),
      User.countDocuments({
        role: 'therapist',
        'therapistProfile.isCompleted': true,
        'therapistProfile.verificationStatus': 'PENDING_APPROVAL'
      }),
      TherapistProfile.countDocuments({ verificationStatus: 'ADMIN_REVIEW' })
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalTherapists,
        pendingReviews: pendingUserTherapists + pendingLegacyProfiles
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching dashboard stats' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('name email onboardingStatus accountStatus createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching users' });
  }
};

exports.getTherapists = async (req, res) => {
  try {
    const therapists = await User.find({ role: 'therapist' })
      .select('name email therapistProfile subscription accountStatus createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, therapists });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching therapists' });
  }
};


exports.getPayments = async (req, res) => {
  try {
    const therapists = await User.find({ role: 'therapist', 'subscription.status': 'active' })
      .select('name email subscription createdAt')
      .sort({ createdAt: -1 });
      
    // Create mock transactions based on active subscriptions for the dashboard
    const transactions = therapists.map(t => ({
      _id: t._id + '_tx',
      therapistName: t.name,
      therapistEmail: t.email,
      plan: t.subscription?.plan || 'basic',
      amount: (['enterprise','elite'].includes(t.subscription?.plan)) ? 199 : (['professional','pro'].includes(t.subscription?.plan)) ? 79 : 29,
      date: t.createdAt,
      status: 'Paid'
    }));

    res.json({ success: true, transactions });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payments' });
  }
};
