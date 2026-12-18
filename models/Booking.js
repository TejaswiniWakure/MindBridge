const { createModel } = require('../utils/mysqlModel');

module.exports = createModel('bookings', {
  modelName: 'Booking',
  defaults: () => ({
    duration: 45,
    sessionType: 'Online',
    reason: '',
    notes: '',
    fee: 0,
    paymentStatus: 'Paid',
    status: 'Pending'
  }),
  refs: {
    user: 'User',
    therapist: 'User'
  },
  extractColumns: (doc) => ({
    userId: doc.user ? String(doc.user._id || doc.user) : null,
    therapistId: doc.therapist ? String(doc.therapist._id || doc.therapist) : null,
    dateStr: doc.dateStr || null,
    status: doc.status || 'Pending'
  })
});
