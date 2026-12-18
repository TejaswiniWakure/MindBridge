const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('assessment_responses', {
  modelName: 'AssessmentResponse',
  refs: {
    userId: 'User',
    attemptId: 'AssessmentAttempt'
  },
  extractColumns: (doc) => ({
    userId: doc.userId ? String(doc.userId._id || doc.userId) : null,
    attemptId: doc.attemptId ? String(doc.attemptId._id || doc.attemptId) : null,
    questionId: doc.questionId || null
  })
});
