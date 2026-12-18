const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('crisis_events', {
  modelName: 'CrisisEvent',
  defaults: () => ({
    actionsTaken: [],
    status: 'open'
  }),
  refs: {
    user: 'User',
    assignedTherapist: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    status: doc.status || 'open'
  })
});
