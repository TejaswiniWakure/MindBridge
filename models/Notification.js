const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('notifications', {
  modelName: 'Notification',
  defaults: () => ({
    read: false
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    isRead: doc.read ? 1 : 0
  })
});
