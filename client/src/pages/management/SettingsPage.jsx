import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { userService } from '../../services/userService';
import { ROLES } from '../../utils/rbac';

function GenderAvatarIcon({ gender }) {
  if (gender === 'Female') {
    return (
      <svg className="w-10 h-10 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="4" />
        <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
        <path d="M8.5 7.5c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
      </svg>
    );
  }

  if (gender === 'Male') {
    return (
      <svg className="w-10 h-10 text-[#1E3A8A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="4" />
        <path d="M5.5 20c0-3.4 2.9-6 6.5-6s6.5 2.6 6.5 6" />
        <path d="M8.5 6.5h7" />
      </svg>
    );
  }

  return (
    <svg className="w-10 h-10 text-[#3B6EA5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" />
      <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    </svg>
  );
}

function skillsToString(skills) {
  if (Array.isArray(skills)) return skills.join(', ');
  if (typeof skills === 'string') return skills;
  return '';
}

export default function SettingsPage() {
  const { user, role, updateUserProfile, updateUserRole } = useAuth();
  const { showToast } = useNotification();

  const isAdmin = role === ROLES.ADMIN;

  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [gender, setGender] = useState(user?.gender || 'Unspecified');
  const [skillsText, setSkillsText] = useState(skillsToString(user?.skills));
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [adminRoleChoice, setAdminRoleChoice] = useState(role || ROLES.MEMBER);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setLocation(user?.location || '');
    setGender(user?.gender || 'Unspecified');
    setSkillsText(skillsToString(user?.skills));
    setAvatar(user?.avatar || '');
    setAdminRoleChoice(role || ROLES.MEMBER);
  }, [user, role]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(String(reader.result || ''));
      showToast('Photo ready. Click Save Settings to update your profile.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    showToast('Photo removed. Gender icon will be shown.', 'info');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await userService.updateProfile({
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        gender,
        avatar,
        skills: parsedSkills,
        ...(isAdmin ? { role: adminRoleChoice } : {}),
      });

      const savedUser = res?.user;
      updateUserProfile({
        email: savedUser?.email || email.trim(),
        phone: savedUser?.phone ?? phone.trim(),
        location: savedUser?.location ?? location.trim(),
        gender: savedUser?.gender || gender,
        avatar: savedUser?.avatar ?? avatar,
        skills: savedUser?.skills || parsedSkills,
      });

      if (isAdmin && adminRoleChoice !== role) {
        updateUserRole(adminRoleChoice);
      }

      showToast('Settings saved to database and visible on Team page.', 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Account Settings
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Update your contact info, location, gender, skills, and profile photo.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-center gap-5 pb-5 border-b border-slate-100">
          <div className="w-20 h-20 rounded-full bg-[#EFF6FF] border-2 border-[#2563EB]/30 flex items-center justify-center overflow-hidden shrink-0">
            {avatar ? (
              <img
                src={avatar}
                alt={user?.fullName || 'User profile'}
                className="w-full h-full object-cover"
              />
            ) : (
              <GenderAvatarIcon gender={gender} />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-slate-900">
              {user?.fullName || 'ZenFlow User'}
            </p>
            <p className="text-xs text-slate-500">
              {avatar
                ? 'Custom profile photo active (visible to all team members)'
                : `No photo uploaded — showing ${gender} icon`}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <label className="px-3.5 py-2 rounded-lg bg-[#EFF6FF] hover:bg-blue-100 text-[#1E3A8A] text-xs font-semibold cursor-pointer transition">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>

              {avatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer transition"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+255 700 000 000"
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="Unspecified">Unspecified</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Skills (Comma Separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. React, Node.js, MongoDB, UI/UX Design"
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          {isAdmin ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1E3A8A] mb-1.5">
                Role (Admin Override)
              </label>
              <select
                value={adminRoleChoice}
                onChange={(e) => setAdminRoleChoice(e.target.value)}
                className="w-full sm:w-72 border border-[#2563EB]/40 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-900 bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value={ROLES.ADMIN}>Admin</option>
                <option value={ROLES.PROJECT_MANAGER}>Project Manager</option>
                <option value={ROLES.MEMBER}>Member</option>
              </select>
            </div>
          ) : (
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Assigned Role
                </p>
                <p className="text-sm font-bold text-[#1E3A8A] mt-0.5">
                  {role || 'Member'}
                </p>
              </div>
              <span className="text-xs text-slate-500">
                Only an Admin can change roles
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}