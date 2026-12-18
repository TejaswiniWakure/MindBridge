const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('assessments', {
  modelName: 'Assessment',
  defaults: () => ({
    questions: [],
    scoringRules: []
  }),
  subdocIdPaths: ['questions'],
  extractColumns: (doc) => ({
    assessmentId: doc.assessmentId || null
  })
});
