const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('therapist_clients', {
  modelName: 'TherapistClient',
  defaults: () => ({
    relationshipStatus: 'ACTIVE',
    startedAt: new Date().toISOString()
  }),
  refs: {
    therapist: 'User',
    client: 'User'
  },
  extractColumns: (doc) => ({
    therapistId: doc.therapist ? String(doc.therapist._id || doc.therapist) : null,
    clientId: doc.client ? String(doc.client._id || doc.client) : null
  })
});
