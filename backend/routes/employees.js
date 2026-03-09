const express = require('express');
const User = require('../models/User');
const Leave = require('../models/Leave');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET all employees (employer only)
router.get('/', authorize('employer'), async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password').sort({ createdAt: -1 });
    // Attach leave counts
    const withStats = await Promise.all(employees.map(async (emp) => {
      const leaves = await Leave.find({ employee: emp._id });
      return {
        ...emp.toObject(),
        stats: {
          total: leaves.length,
          pending: leaves.filter(l => l.status === 'pending').length,
          approved: leaves.filter(l => l.status === 'approved').length,
          rejected: leaves.filter(l => l.status === 'rejected').length,
        }
      };
    }));
    res.json(withStats);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET analytics summary (employer only)
router.get('/analytics', authorize('employer'), async (req, res) => {
  try {
    const employees = await User.countDocuments({ role: 'employee' });
    const leaves = await Leave.find({});
    const byType = {};
    const byMonth = {};
    leaves.forEach(l => {
      byType[l.leaveType] = (byType[l.leaveType] || 0) + 1;
      const m = new Date(l.startDate).toLocaleString('default', { month: 'short', year: '2-digit' });
      byMonth[m] = (byMonth[m] || 0) + 1;
    });
    res.json({
      totalEmployees: employees,
      totalLeaves: leaves.length,
      pending: leaves.filter(l => l.status === 'pending').length,
      approved: leaves.filter(l => l.status === 'approved').length,
      rejected: leaves.filter(l => l.status === 'rejected').length,
      byType,
      byMonth,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
