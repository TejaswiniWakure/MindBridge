const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('habit_logs', {
  modelName: 'HabitLog',
  defaults: () => ({
    completed: false
  }),
  refs: {
    user: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null
  })
});
