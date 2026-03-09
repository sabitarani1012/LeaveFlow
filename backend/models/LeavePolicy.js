const mongoose = require('mongoose');

const leavePolicySchema = new mongoose.Schema({
  sick: { type: Number, default: 12 },
  casual: { type: Number, default: 12 },
  annual: { type: Number, default: 18 },
  maternity: { type: Number, default: 180 },
  paternity: { type: Number, default: 15 },
  other: { type: Number, default: 5 },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('LeavePolicy', leavePolicySchema);
