const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { authorizePermission } = require('../middleware/rbacMiddleware');

const router = express.Router();

function parseSkills(skillsInput) {
  if (Array.isArray(skillsInput)) {
    return skillsInput.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skillsInput === 'string' && skillsInput.trim()) {
    return skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

// GET /api/users - Fetch all real members including avatar, gender, and skills
router.get('/', protect, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load team members.' });
  }
});

// PUT /api/users/profile - Update logged-in user's profile, avatar, and skills in MongoDB
router.put('/profile', protect, async (req, res) => {
  try {
    const { email, phone, location, gender, avatar, skills, role } = req.body;
    const updates = {};

    if (email && String(email).trim()) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const taken = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id },
      });
      if (taken) {
        return res.status(409).json({ message: 'This email is already in use.' });
      }
      updates.email = normalizedEmail;
    }

    if (phone !== undefined) updates.phone = String(phone).trim();
    if (location !== undefined) updates.location = String(location).trim();
    if (['Unspecified', 'Male', 'Female'].includes(gender)) updates.gender = gender;
    if (avatar !== undefined) updates.avatar = String(avatar);
    if (skills !== undefined) updates.skills = parseSkills(skills);

    // Only Admin can change their own role
    if (req.user.role === 'Admin' && ['Admin', 'Project Manager', 'Member'].includes(role)) {
      updates.role = role;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: updatedUser,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: err?.message || 'Failed to update user profile.' });
  }
});

// POST /api/users - Admin adds a new team member
router.post('/', protect, authorizePermission('manage_users'), async (req, res) => {
  try {
    const { fullName, email, role, skills, password } = req.body;
    if (!fullName || !email) {
      return res.status(400).json({ message: 'Full name and email are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const rawPassword = password && String(password).length >= 6 ? String(password) : 'Zenflow@123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const created = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: ['Admin', 'Project Manager', 'Member'].includes(role) ? role : 'Member',
      skills: parseSkills(skills),
      isActive: true,
    });

    const safeUser = created.toObject();
    delete safeUser.password;

    return res.status(201).json({ message: 'Member added.', user: safeUser });
  } catch (err) {
    return res.status(500).json({ message: err?.message || 'Failed to add member.' });
  }
});

module.exports = router;