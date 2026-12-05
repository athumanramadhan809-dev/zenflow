import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { hasPermission } from '../../utils/rbac';

const ALL_PERMISSIONS = [
  'view_dashboard',
  'view_projects',
  'create_project',
  'edit_project',
  'delete_project',
  'assign_task',
  'update_own_task',
  'view_team',
  'manage_users',
  'manage_roles',
];

const INITIAL_ROLE_MATRIX = [
  {
    role: 'Admin',
    description: 'Full system control over projects, tasks, users, and RBAC rules.',
    permissions: [...ALL_PERMISSIONS],
  },
  {
    role: 'Project Manager',
    description: 'Creates and manages projects, assigns tasks, and tracks team progress.',
    permissions: [
      'view_dashboard',
      'view_projects',
      'create_project',
      'edit_project',
      'assign_task',
      'update_own_task',
      'view_team',
    ],
  },
  {
    role: 'Member',
    description: 'Views assigned projects and updates status of personal tasks.',
    permissions: ['view_dashboard', 'view_projects', 'update_own_task'],
  },
];

export default function RolesPermissionsPage() {
  const { role } = useAuth();
  const { showToast } = useNotification();
  const canManageRoles = hasPermission(role, 'manage_roles');

  const [matrix, setMatrix] = useState(INITIAL_ROLE_MATRIX);

  const handleTogglePermission = (targetRole, perm) => {
    if (!canManageRoles) return;
    if (targetRole === 'Admin' && perm === 'manage_roles') {
      showToast('Admin must retain manage_roles permission.', 'error');
      return;
    }

    setMatrix((prev) =>
      prev.map((item) => {
        if (item.role !== targetRole) return item;
        const exists = item.permissions.includes(perm);
        const nextPermissions = exists
          ? item.permissions.filter((p) => p !== perm)
          : [...item.permissions, perm];
        return { ...item, permissions: nextPermissions };
      })
    );
    showToast(`Updated "${perm}" rule for ${targetRole}.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Roles &amp; RBAC Rules
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {canManageRoles
              ? 'Click any permission rule below to enable or disable it for a role.'
              : 'Review the access rules and permissions enforced for each role in ZenFlow.'}
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold">
          {canManageRoles ? 'Admin Edit Mode' : `View-Only Rules (${role})`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {matrix.map((item) => {
          const isCurrentUserRole = item.role === role;
          return (
            <div
              key={item.role}
              className={`bg-white rounded-xl p-6 border shadow-xs space-y-4 ${
                isCurrentUserRole ? 'border-[#2563EB]' : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#1E3A8A]">{item.role}</h2>
                {isCurrentUserRole && (
                  <span className="px-2 py-0.5 rounded bg-[#2563EB] text-white text-[10px] font-bold uppercase">
                    Your Role
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>

              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Permissions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_PERMISSIONS.map((perm) => {
                    const enabled = item.permissions.includes(perm);
                    if (!canManageRoles && !enabled) return null;

                    return (
                      <button
                        key={perm}
                        type="button"
                        disabled={!canManageRoles}
                        onClick={() => handleTogglePermission(item.role, perm)}
                        className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                          enabled
                            ? 'bg-[#EFF6FF] text-[#1E3A8A] border border-[#2563EB]/30'
                            : 'bg-slate-100 text-slate-400 line-through'
                        } ${canManageRoles ? 'cursor-pointer hover:opacity-85' : 'cursor-default'}`}
                      >
                        {perm}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}