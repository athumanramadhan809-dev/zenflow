import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { userService } from '../../services/userService';
import { hasPermission } from '../../utils/rbac';

function getMemberId(member) {
  return member?._id || member?.id || member?.email;
}

function formatSkills(skills) {
  if (Array.isArray(skills) && skills.length > 0) {
    return skills.filter(Boolean);
  }
  if (typeof skills === 'string' && skills.trim()) {
    return skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function MemberAvatar({ member }) {
  if (member?.avatar) {
    return (
      <img
        src={member.avatar}
        alt={member.fullName || 'Team member'}
        className="w-11 h-11 rounded-full object-cover border border-[#2563EB]/30 shrink-0"
      />
    );
  }

  const gender = member?.gender;

  if (gender === 'Female') {
    return (
      <div className="w-11 h-11 rounded-full bg-[#EFF6FF] border border-[#2563EB]/30 flex items-center justify-center text-[#2563EB] shrink-0">
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <path d="M8.5 7.5c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
        </svg>
      </div>
    );
  }

  if (gender === 'Male') {
    return (
      <div className="w-11 h-11 rounded-full bg-[#EFF6FF] border border-[#1E3A8A]/30 flex items-center justify-center text-[#1E3A8A] shrink-0">
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M5.5 20c0-3.4 2.9-6 6.5-6s6.5 2.6 6.5 6" />
          <path d="M8.5 6.5h7" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-full bg-[#EFF6FF] border border-[#3B6EA5]/30 flex items-center justify-center text-sm font-bold text-[#1E3A8A] shrink-0">
      {(member?.fullName || 'U').charAt(0).toUpperCase()}
    </div>
  );
}

export default function TeamPage() {
  const { role } = useAuth();
  const { showToast } = useNotification();
  const canManageUsers = hasPermission(role, 'manage_users');

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteData, setInviteData] = useState({
    fullName: '',
    email: '',
    role: 'Member',
    skills: '',
    password: '',
  });

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getTeamMembers();
      setMembers(Array.isArray(res?.users) ? res.users : []);
    } catch (err) {
      showToast(err?.message || 'Failed to load team members.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!canManageUsers) {
      showToast('Only an Admin can add new team members.', 'error');
      return;
    }

    try {
      await userService.inviteMember({
        fullName: inviteData.fullName.trim(),
        email: inviteData.email.trim().toLowerCase(),
        role: inviteData.role,
        skills: formatSkills(inviteData.skills),
        password: inviteData.password || undefined,
      });

      setInviteData({
        fullName: '',
        email: '',
        role: 'Member',
        skills: '',
        password: '',
      });
      showToast('New team member added to database.', 'success');
      await loadMembers();
    } catch (err) {
      showToast(err?.message || 'Failed to add team member.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Team Members
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {canManageUsers
              ? 'View team profiles, roles, and skills, or add new members.'
              : 'View team members, their roles, and their skills across ZenFlow.'}
          </p>
        </div>

        {!canManageUsers && (
          <span className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold">
            Read-Only Access ({role})
          </span>
        )}
      </div>

      {canManageUsers && (
        <form
          onSubmit={handleAddMember}
          className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Full Name"
            value={inviteData.fullName}
            onChange={(e) =>
              setInviteData((p) => ({ ...p, fullName: e.target.value }))
            }
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <input
            type="email"
            required
            placeholder="Email Address"
            value={inviteData.email}
            onChange={(e) =>
              setInviteData((p) => ({ ...p, email: e.target.value }))
            }
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <input
            type="text"
            placeholder="Skills (e.g. React, Node, QA)"
            value={inviteData.skills}
            onChange={(e) =>
              setInviteData((p) => ({ ...p, skills: e.target.value }))
            }
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <input
            type="password"
            placeholder="Password (optional)"
            value={inviteData.password}
            onChange={(e) =>
              setInviteData((p) => ({ ...p, password: e.target.value }))
            }
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <select
            value={inviteData.role}
            onChange={(e) =>
              setInviteData((p) => ({ ...p, role: e.target.value }))
            }
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="Member">Member</option>
            <option value="Project Manager">Project Manager</option>
            <option value="Admin">Admin</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
          >
            + Add Member
          </button>
        </form>
      )}

      {loading ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          Loading team members...
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          No team members found in database yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {members.map((member) => {
            const skillsList = formatSkills(member.skills);

            return (
              <div
                key={getMemberId(member)}
                className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs flex items-start gap-4"
              >
                <MemberAvatar member={member} />

                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 truncate">
                      {member.fullName}
                    </h2>
                    <p className="text-xs text-slate-500 truncate">
                      {member.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold">
                      {member.role || 'Member'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {member.isActive === false ? 'Inactive' : 'Active'}
                    </span>
                  </div>

                  <div className="pt-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Skills
                    </p>
                    {skillsList.length === 0 ? (
                      <p className="text-xs text-slate-400">No skills listed</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {skillsList.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded bg-[#F8FAFC] border border-slate-200 text-slate-700 text-xs font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}