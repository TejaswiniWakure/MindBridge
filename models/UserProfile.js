const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('user_profiles', {
  modelName: 'UserProfile',
  refs: {
    userId: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.userId ? String(doc.userId._id || doc.userId) : null
  })
});
