const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');
const { authorizePermission } = require('../middleware/rbacMiddleware');

const router = express.Router();

// GET /api/projects - Returns all projects (including isDeleted: true for Trash & Recover)
router.get('/', protect, async (req, res) => {
  try {
    const { search = '', status = 'All' } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    const projects = await Project.find(filter)
      .populate('ownerId', 'fullName email role avatar gender')
      .populate('members', 'fullName email role avatar gender')
      .sort({ createdAt: -1 });

    return res.status(200).json({ projects });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to fetch projects.' });
  }
});

// POST /api/projects - Create a new project
router.post('/', protect, authorizePermission('create_project'), async (req, res) => {
  try {
    const { title, description, status, dueDate, members, isDeleted } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Project title is required.' });
    }

    const cleanMembers = Array.isArray(members)
      ? members
          .map((m) => (typeof m === 'object' && m !== null ? m._id || m.id : m))
          .filter(Boolean)
      : [];

    const project = await Project.create({
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      status: status || 'Planned',
      dueDate: dueDate || undefined,
      ownerId: req.user._id,
      members: cleanMembers,
      isDeleted: typeof isDeleted === 'boolean' ? isDeleted : false,
    });

    const populated = await Project.findById(project._id).populate(
      'members',
      'fullName email role avatar gender'
    );

    return res.status(201).json({
      message: 'Project created successfully.',
      project: populated || project,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to create project.' });
  }
});

// PUT /api/projects/:id - Update status, members, details, or partial delete (isDeleted)
router.put('/:id', protect, authorizePermission('edit_project'), async (req, res) => {
  try {
    const { title, description, status, dueDate, members, isDeleted } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (status !== undefined) updates.status = status;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (typeof isDeleted === 'boolean') updates.isDeleted = isDeleted;

    if (Array.isArray(members)) {
      updates.members = members
        .map((m) => (typeof m === 'object' && m !== null ? m._id || m.id : m))
        .filter(Boolean);
    }

    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('members', 'fullName email role avatar gender');

    if (!updated) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.status(200).json({
      message: 'Project updated successfully.',
      project: updated,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to update project.' });
  }
});

// GET /api/projects/:id/tasks - Fetch tasks belonging to a project
router.get('/:id/tasks', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.id })
      .populate('assignedTo', 'fullName email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ tasks });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to fetch project tasks.' });
  }
});

module.exports = router;