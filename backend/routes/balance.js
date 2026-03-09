const express = require('express');
const LeaveBalance = require('../models/LeaveBalance');
const Leave = require('../models/Leave');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

async function getOrCreate(employeeId) {
  let bal = await LeaveBalance.findOne({ employee: employeeId });
  if (!bal) bal = await LeaveBalance.create({ employee: employeeId });
  return bal;
}

// GET my balance
router.get('/me', async (req, res) => {
  try {
    const bal = await getOrCreate(req.user._id);
    res.json(bal);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all employees' balances (employer only)
router.get('/all', authorize('employer'), async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('name email');
    const results = await Promise.all(employees.map(async (emp) => {
      const bal = await getOrCreate(emp._id);
      return { employee: emp, balance: bal };
    }));
    res.json(results);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH update balance for employee (employer only)
router.patch('/:employeeId', authorize('employer'), async (req, res) => {
  try {
    const bal = await getOrCreate(req.params.employeeId);
    const types = ['sick', 'casual', 'annual', 'maternity', 'paternity', 'other'];
    types.forEach(t => {
      if (req.body[t]?.total !== undefined) bal[t].total = req.body[t].total;
    });
    await bal.save();
    res.json(bal);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
