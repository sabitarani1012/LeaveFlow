const express = require('express');
const LeavePolicy = require('../models/LeavePolicy');
const LeaveBalance = require('../models/LeaveBalance');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET current policy (everyone can read)
router.get('/', async (req, res) => {
  try {
    let policy = await LeavePolicy.findOne().populate('updatedBy', 'name');
    if (!policy) policy = await LeavePolicy.create({});
    res.json(policy);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH update policy (employer only)
router.patch('/', authorize('employer'), async (req, res) => {
  try {
    const types = ['sick', 'casual', 'annual', 'maternity', 'paternity', 'other'];
    let policy = await LeavePolicy.findOne();
    if (!policy) policy = new LeavePolicy();

    types.forEach(t => {
      if (req.body[t] !== undefined && Number(req.body[t]) >= 0) {
        policy[t] = Number(req.body[t]);
      }
    });
    policy.updatedBy = req.user._id;
    await policy.save();

    // Sync all employee balances totals to new policy
    const employees = await User.find({ role: 'employee' }).select('_id');
    await Promise.all(employees.map(async emp => {
      let bal = await LeaveBalance.findOne({ employee: emp._id });
      if (!bal) bal = new LeaveBalance({ employee: emp._id });
      types.forEach(t => { bal[t].total = policy[t]; });
      await bal.save();
    }));

    await policy.populate('updatedBy', 'name');
    res.json(policy);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
