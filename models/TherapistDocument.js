const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('therapist_documents', {
  modelName: 'TherapistDocument',
  defaults: () => ({
    verificationStatus: 'PENDING',
    verificationMethod: 'HYBRID',
    aiCheckStatus: 'PENDING',
    uploadedAt: new Date().toISOString()
  }),
  refs: {
    therapistId: 'User',
    therapist: 'User'
  },
  extractColumns: (doc) => ({
    therapistId: doc.therapistId
      ? String(doc.therapistId._id || doc.therapistId)
      : doc.therapist
        ? String(doc.therapist._id || doc.therapist)
        : null
  })
});
