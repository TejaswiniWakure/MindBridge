const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('wellness_plans', {
  modelName: 'WellnessPlan',
  defaults: () => ({
    secondaryDomains: [],
    status: 'DRAFT',
    version: 1,
    phases: [],
    generatedFrom: { assessmentResults: [] }
  }),
  subdocIdPaths: ['phases.items'],
  refs: {
    userId: 'User',
    'generatedFrom.assessmentResults': 'AssessmentResult'
  },
  extractColumns: (doc) => ({
    userId: doc.userId ? String(doc.userId._id || doc.userId) : null,
    status: doc.status || 'DRAFT'
  })
});
