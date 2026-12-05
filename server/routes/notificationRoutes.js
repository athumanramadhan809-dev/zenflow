const express = require('express');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/notifications - Fetch notifications for the logged-in user
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipientId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ notifications });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch notifications.' });
  }
});

// POST /api/notifications - Create notification for a target member (by recipientId or recipientEmail)
router.post('/', protect, async (req, res) => {
  try {
    const { recipientId, recipientEmail, title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required.' });
    }

    let targetId = recipientId;
    if (!targetId && recipientEmail) {
      const targetUser = await User.findOne({
        email: String(recipientEmail).trim().toLowerCase(),
      }).select('_id');
      targetId = targetUser?._id;
    }

    if (!targetId) {
      return res.status(404).json({ message: 'Recipient user not found.' });
    }

    const created = await Notification.create({
      recipientId: targetId,
      title: String(title).trim(),
      message: String(message).trim(),
      isRead: false,
    });

    return res.status(201).json({ notification: created });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create notification.' });
  }
});

// PATCH /api/notifications/read-all
router.patch('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    return res.status(200).json({ message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update notifications.' });
  }
});

module.exports = router;