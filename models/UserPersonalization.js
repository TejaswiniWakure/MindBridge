const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('user_personalizations', {
  modelName: 'UserPersonalization',
  defaults: () => ({
    secondaryDomains: [],
    priorityAreas: [],
    assessmentSources: [],
    recommendedDomains: [],
    version: 1,
    generatedAt: new Date().toISOString()
  }),
  refs: {
    userId: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.userId ? String(doc.userId._id || doc.userId) : null
  })
});
