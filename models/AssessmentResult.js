const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('assessment_results', {
  modelName: 'AssessmentResult',
  defaults: () => ({
    responses: [],
    riskFlags: []
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    assessmentId: doc.assessmentId || null
  })
});
