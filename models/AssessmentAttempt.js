const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('assessment_attempts', {
  modelName: 'AssessmentAttempt',
  defaults: () => ({
    currentQuestionIndex: 0,
    selectedQuestionIds: [],
    status: 'NOT_STARTED'
  }),
  refs: {
    userId: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.userId ? String(doc.userId._id || doc.userId) : null,
    assessmentId: doc.assessmentId || null,
    status: doc.status || 'NOT_STARTED'
  })
});
