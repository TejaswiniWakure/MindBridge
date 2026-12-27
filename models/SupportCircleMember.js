const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('support_circle_members', {
  modelName: 'SupportCircleMember',
  defaults: () => ({
    status: 'ACTIVE',
    permissions: {
      emergencyAlerts: true,
      planProgress: false,
      wellnessSummary: false
    }
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    status: doc.status || 'ACTIVE'
  })
});
