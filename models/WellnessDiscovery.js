const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('wellness_discoveries', {
  modelName: 'WellnessDiscovery',
  refs: {
    userId: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.userId ? String(doc.userId._id || doc.userId) : null,
    questionId: doc.questionId || null
  })
});
