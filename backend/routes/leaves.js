const express = require('express');
const { body, validationResult } = require('express-validator');
const Leave = require('../models/Leave');
const LeaveBalance = require('../models/LeaveBalance');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

async function getOrCreateBalance(empId) {
  let bal = await LeaveBalance.findOne({ employee: empId });
  if (!bal) bal = await LeaveBalance.create({ employee: empId });
  return bal;
}

// POST apply for leave
router.post('/',
  authorize('employee'),
  [
    body('leaveType').isIn(['sick','casual','annual','maternity','paternity','other']).withMessage('Invalid leave type'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('reason').trim().isLength({ min: 5 }).withMessage('Reason must be at least 5 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    try {
      const { leaveType, startDate, endDate, reason } = req.body;
      if (new Date(endDate) < new Date(startDate))
        return res.status(400).json({ message: 'End date must be on or after start date' });

      const leave = await Leave.create({ employee: req.user._id, leaveType, startDate, endDate, reason });
      await leave.populate('employee', 'name email');

      // Notify all employers
      const employers = await User.find({ role: 'employer' }).select('_id');
      await Promise.all(employers.map(emp =>
        Notification.create({
          user: emp._id,
          message: `${req.user.name} applied for ${leaveType} leave (${new Date(startDate).toLocaleDateString()})`,
          type: 'leave_applied',
          refId: leave._id,
        })
      ));

      res.status(201).json(leave);
    } catch (err) { res.status(500).json({ message: err.message }); }
  }
);

// GET leaves
router.get('/', async (req, res) => {
  try {
    const filter = req.user.role === 'employee' ? { employee: req.user._id } : {};
    const leaves = await Leave.find(filter)
      .populate('employee', 'name email')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET calendar — all approved leaves (all authenticated users)
router.get('/calendar', async (req, res) => {
  try {
    const leaves = await Leave.find({ status: 'approved' })
      .populate('employee', 'name')
      .select('employee leaveType startDate endDate');
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single leave
router.get('/:id', async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'name email')
      .populate('reviewedBy', 'name email');
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (req.user.role === 'employee' && leave.employee._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });
    res.json(leave);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH review leave
router.patch('/:id/review',
  authorize('employer'),
  [body('status').isIn(['approved','rejected']).withMessage('Status must be approved or rejected')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    try {
      const leave = await Leave.findById(req.params.id).populate('employee', 'name email');
      if (!leave) return res.status(404).json({ message: 'Leave not found' });
      if (leave.status !== 'pending') return res.status(400).json({ message: 'Already reviewed' });

      leave.status = req.body.status;
      leave.reviewedBy = req.user._id;
      leave.reviewNote = req.body.reviewNote || '';
      await leave.save();

      // Update leave balance if approved
      if (req.body.status === 'approved') {
        const days = Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000*60*60*24)) + 1;
        const bal = await getOrCreateBalance(leave.employee._id);
        if (bal[leave.leaveType]) bal[leave.leaveType].used += days;
        await bal.save();
      }

      // Notify employee
      await Notification.create({
        user: leave.employee._id,
        message: `Your ${leave.leaveType} leave was ${req.body.status}${req.body.reviewNote ? ': ' + req.body.reviewNote : '.'}`,
        type: req.body.status === 'approved' ? 'leave_approved' : 'leave_rejected',
        refId: leave._id,
      });

      await leave.populate('reviewedBy', 'name email');
      res.json(leave);
    } catch (err) { res.status(500).json({ message: err.message }); }
  }
);

module.exports = router;
