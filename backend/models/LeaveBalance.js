const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  sick: { total: { type: Number, default: 12 }, used: { type: Number, default: 0 } },
  casual: { total: { type: Number, default: 12 }, used: { type: Number, default: 0 } },
  annual: { total: { type: Number, default: 18 }, used: { type: Number, default: 0 } },
  maternity: { total: { type: Number, default: 180 }, used: { type: Number, default: 0 } },
  paternity: { total: { type: Number, default: 15 }, used: { type: Number, default: 0 } },
  other: { total: { type: Number, default: 5 }, used: { type: Number, default: 0 } },
}, { timestamps: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);
