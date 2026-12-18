const rateLimit = require('express-rate-limit');

exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increase max heavily for testing
  message: { success: false, message: 'Too many requests' }
});

exports.authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 1000, // Increase max heavily for testing
  message: { success: false, message: 'Too many login attempts' }
});
