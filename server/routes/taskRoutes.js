const express = require('express');
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');
const { authorizePermission } = require('../middleware/rbacMiddleware');

const router = express.Router();

const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const ALLOWED_STATUSES = ['To Do', 'In Progress', 'Review', 'Done'];

// GET /api/tasks/my-tasks
router.get('/my-tasks', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ isDeleted: { $ne: true } })
      .populate('projectId', 'title status dueDate')
      .populate('assignedTo', 'fullName email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ tasks });
  } catch (err) {
    console.error('Fetch tasks error:', err);
    return res.status(503).json({
      message: 'Unable to load tasks right now. Please try again.',
    });
  }
});

// POST /api/tasks
router.post('/', protect, authorizePermission('assign_task'), async (req, res) => {
  try {
    const { projectId, title, description, priority, status, assignedTo, dueDate } =
      req.body;

    if (!projectId || !title || !String(title).trim()) {
      return res.status(400).json({
        message: 'Project and task title are required.',
      });
    }

    const safePriority = ALLOWED_PRIORITIES.includes(priority)
      ? priority
      : 'Medium';
    const safeStatus = ALLOWED_STATUSES.includes(status) ? status : 'To Do';

    const created = await Task.create({
      projectId,
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      priority: safePriority,
      status: safeStatus,
      assignedTo: assignedTo || null,
      dueDate: dueDate || undefined,
      isDeleted: false,
    });

    const populated = await Task.findById(created._id)
      .populate('projectId', 'title status dueDate')
      .populate('assignedTo', 'fullName email role');

    return res.status(201).json({
      message: 'Task created successfully.',
      task: populated || created,
    });
  } catch (err) {
    console.error('Create task error:', err);
    return res.status(503).json({
      message: 'Could not save task right now. Please verify your inputs and try again.',
    });
  }
});

// PUT /api/tasks/:id (supports priority, assignee, dueDate, status)
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, description, priority, status, assignedTo, dueDate } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: 'Task title cannot be empty.' });
      }
      updates.title = String(title).trim();
    }

    if (description !== undefined) {
      updates.description = String(description).trim();
    }

    if (priority !== undefined) {
      if (!ALLOWED_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid task priority selected.' });
      }
      updates.priority = priority;
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid task status selected.' });
      }
      updates.status = status;
    }

    if (assignedTo !== undefined) {
      updates.assignedTo = assignedTo || null;
    }

    if (dueDate !== undefined) {
      updates.dueDate = dueDate || null;
    }

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('projectId', 'title status dueDate')
      .populate('assignedTo', 'fullName email role');

    if (!updated) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.status(200).json({
      message: 'Task updated successfully.',
      task: updated,
    });
  } catch (err) {
    console.error('Update task error:', err);
    return res.status(503).json({
      message: 'Unable to update task right now. Please try again.',
    });
  }
});

// PATCH /api/tasks/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.status(200).json({
      message: 'Task status updated.',
      task: updated,
    });
  } catch (err) {
    console.error('Update task status error:', err);
    return res.status(503).json({
      message: 'Unable to update task status right now.',
    });
  }
});

module.exports = router;