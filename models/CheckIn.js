const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('check_ins', {
  modelName: 'CheckIn',
  defaults: () => ({
    scores: { mood: 0, stress: 0, energy: 0, sleep: 0 }
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null
  })
});
