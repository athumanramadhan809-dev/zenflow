const express = require('express');
const Role = require('../models/Role');
const { protect } = require('../middleware/authMiddleware');
const { authorizePermission } = require('../middleware/rbacMiddleware');

const router = express.Router();

// GET /api/roles
router.get('/', protect, authorizePermission('manage_roles'), async (req, res) => {
  try {
    const roles = await Role.find().sort({ name: 1 });
    return res.status(200).json({ roles });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch roles.' });
  }
});

module.exports = router;