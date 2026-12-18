const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('triage_responses', {
  modelName: 'TriageResponse',
  defaults: () => ({
    symptomResponses: [],
    problemAreas: [],
    safetyResponses: [],
    assignedAssessments: [],
    suicideRisk: 'none'
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null
  })
});
