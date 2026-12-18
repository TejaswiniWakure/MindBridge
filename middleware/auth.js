const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.query?.token) {
    token = req.query.token;
  }

  if (!token) return res.status(401).json({ message: 'Not authorized to access this route' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ message: 'User no longer exists' });
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized to access this route' });
  }
};

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'User role not authorized to access this route' });
    }
    next();
  };
};

/**
 * Enforces Rule 4 & 5: Lock routes until onboarding is complete.
 */
exports.requireOnboarding = (req, res, next) => {
  if (req.user.role !== 'user') return next(); // Therapists/Admins bypass user onboarding

  if (req.user.onboardingStatus !== 'COMPLETED' || !req.user.assessmentCompleted) {
    return res.status(403).json({ 
      message: 'Complete your wellness onboarding and assessment to unlock your personalized Mindwell experience.',
      errorCode: 'ONBOARDING_INCOMPLETE',
      onboardingStatus: req.user.onboardingStatus
    });
  }
  next();
};
