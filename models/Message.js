const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('messages', {
  modelName: 'Message',
  defaults: () => ({
    read: false
  }),
  refs: {
    sender: 'User',
    receiver: 'User'
  },
  extractColumns: (doc) => ({
    senderId: doc.sender ? String(doc.sender._id || doc.sender) : null,
    receiverId: doc.receiver ? String(doc.receiver._id || doc.receiver) : null,
    conversationId: doc.conversationId || null
  })
});
