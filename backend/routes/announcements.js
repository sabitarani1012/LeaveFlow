const express = require('express');
const { body, validationResult } = require('express-validator');
const Announcement = require('../models/Announcement');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET all announcements
router.get('/', async (req, res) => {
  try {
    const items = await Announcement.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(items);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create announcement (employer only)
router.post('/',
  authorize('employer'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('body').trim().notEmpty().withMessage('Body is required'),
    body('priority').optional().isIn(['normal', 'important', 'urgent']),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    try {
      const item = await Announcement.create({ ...req.body, createdBy: req.user._id });
      await item.populate('createdBy', 'name');
      res.status(201).json(item);
    } catch (err) { res.status(500).json({ message: err.message }); }
  }
);

// DELETE announcement (employer only)
router.delete('/:id', authorize('employer'), async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
