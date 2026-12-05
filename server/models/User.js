const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['Admin', 'Project Manager', 'Member'],
      default: 'Member',
    },
    phone: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    gender: {
      type: String,
      enum: ['Unspecified', 'Male', 'Female'],
      default: 'Unspecified',
    },
    avatar: { type: String, default: '' },
    skills: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    resetPasswordToken: { type: String, default: '' },
    resetPasswordExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);