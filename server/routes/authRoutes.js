const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'zenflow-dev-secret-change-in-prod';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function formatUserResponse(user) {
  return {
    id: user._id,
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role || 'Member',
    phone: user.phone || '',
    location: user.location || '',
    gender: user.gender || 'Unspecified',
    avatar: user.avatar || '',
    skills: Array.isArray(user.skills) ? user.skills : [],
    isActive: user.isActive !== false,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (
      !fullName ||
      !String(fullName).trim() ||
      !email ||
      !String(email).trim() ||
      !password
    ) {
      return res
        .status(400)
        .json({ message: 'Full name, email, and password are required.' });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      return res
        .status(409)
        .json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const assignedRole = ['Admin', 'Project Manager', 'Member'].includes(role)
      ? role
      : 'Member';

    const created = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: assignedRole,
      isActive: true,
    });

    const token = signToken(created._id);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: formatUserResponse(created),
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(503).json({
      message: 'Unable to complete registration right now. Please try again.',
    });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !String(email).trim() || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.isActive === false) {
      return res
        .status(403)
        .json({ message: 'This account is inactive. Contact an administrator.' });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      message: 'Signed in successfully.',
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(503).json({
      message: 'Authentication service is temporarily unavailable. Please try again.',
    });
  }
});

// POST /api/auth/google
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ message: 'Google token is required.' });
    }

    const googleRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );

    if (!googleRes.ok) {
      return res
        .status(401)
        .json({ message: 'Invalid or expired Google sign-in token.' });
    }

    const payload = await googleRes.json();

    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (expectedClientId && payload.aud !== expectedClientId) {
      return res
        .status(401)
        .json({ message: 'Google client ID mismatch.' });
    }

    const email = String(payload.email || '').trim().toLowerCase();
    if (!email) {
      return res
        .status(400)
        .json({ message: 'Google account email not found.' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      const randomPassword = await bcrypt.hash(
        `google_${Date.now()}_${Math.random()}`,
        10
      );
      user = await User.create({
        fullName: payload.name || email.split('@')[0],
        email,
        password: randomPassword,
        role: 'Member',
        avatar: payload.picture || '',
        isActive: true,
      });
    } else if (!user.avatar && payload.picture) {
      user.avatar = payload.picture;
      await user.save();
    }

    if (user.isActive === false) {
      return res
        .status(403)
        .json({ message: 'This account is inactive. Contact an administrator.' });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      message: 'Signed in with Google.',
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(503).json({
      message: 'Google sign-in is temporarily unavailable. Please try again.',
    });
  }
});

// POST /api/auth/forgot-password - Generates reset code and stores hash + expiry in MongoDB
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // Return uniform response so non-existent emails cannot be enumerated
    if (!user) {
      return res.status(200).json({
        message: 'If an account exists with that email, a reset code has been generated.',
      });
    }

    const resetCode = String(crypto.randomInt(100000, 999999));
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetCode)
      .digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

    console.log(`[ZenFlow Password Reset] Email: ${normalizedEmail} | Code: ${resetCode}`);

    return res.status(200).json({
      message:
        'Password reset code generated (valid for 15 minutes). Check server console in local dev or your email provider.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(503).json({
      message: 'Unable to process password reset request right now.',
    });
  }
});

// POST /api/auth/reset-password - Verifies reset code and updates password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        message: 'Email, reset code, and new password are required.',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const hashedToken = crypto
      .createHash('sha256')
      .update(String(code).trim())
      .digest('hex');

    const user = await User.findOne({
      email: normalizedEmail,
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired reset code.',
      });
    }

    user.password = await bcrypt.hash(String(newPassword), 10);
    user.resetPasswordToken = '';
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({
      message: 'Password updated successfully. You can now sign in.',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(503).json({
      message: 'Unable to reset password right now. Please try again.',
    });
  }
});

module.exports = router;