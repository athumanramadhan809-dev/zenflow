const express = require('express');
const Message = require('../models/Message');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/chat - Fetch chat messages from MongoDB
router.get('/', protect, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 }).limit(200);
    return res.status(200).json({ messages });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to load chat messages.' });
  }
});

// POST /api/chat - Save a new chat message to MongoDB
router.post('/', protect, async (req, res) => {
  try {
    const { topicType, topicRef, text } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: 'Message text is required.' });
    }

    const normalizedTopicType = topicType === 'Task' ? 'Task' : 'Project';

    const created = await Message.create({
      senderId: req.user._id,
      senderName: req.user.fullName || req.user.email || 'ZenFlow User',
      senderRole: req.user.role || 'Member',
      topicType: normalizedTopicType,
      topicRef: topicRef ? String(topicRef).trim() : '',
      text: String(text).trim(),
    });

    return res.status(201).json({
      message: 'Message saved.',
      chatMessage: created,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to save chat message.' });
  }
});

module.exports = router;