const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('resources', {
  modelName: 'Resource',
  defaults: () => ({
    domains: [],
    patterns: [],
    tags: [],
    active: true
  }),
  extractColumns: (doc) => ({
    type: doc.type || null,
    active: doc.active === false ? 0 : 1
  })
});
