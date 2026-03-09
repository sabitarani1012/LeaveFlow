const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['leave_approved', 'leave_rejected', 'leave_applied', 'announcement'], default: 'leave_applied' },
  read: { type: Boolean, default: false },
  refId: { type: mongoose.Schema.Types.ObjectId, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
