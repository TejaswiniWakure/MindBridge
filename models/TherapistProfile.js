const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('therapist_profiles', {
  modelName: 'TherapistProfile',
  defaults: () => ({
    languages: [],
    specializations: [],
    availability: [],
    verificationStatus: 'DRAFT',
    subscriptionStatus: 'INACTIVE'
  }),
  refs: {
    user: 'User',
    reviewedBy: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    verificationStatus: doc.verificationStatus || 'DRAFT'
  })
});
