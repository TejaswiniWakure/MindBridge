const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('support_circle_activities', {
  modelName: 'SupportCircleActivity',
  defaults: () => ({
    type: 'NOTE'
  }),
  refs: {
    user: 'User',
    member: 'SupportCircleMember'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    memberId: doc.memberId ? String(doc.memberId) : null,
    type: doc.type || 'NOTE'
  })
});
