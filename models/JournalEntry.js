const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('journal_entries', {
  modelName: 'JournalEntry',
  defaults: () => ({
    aiAnalysisEnabled: false,
    aiThemes: []
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null
  })
});
