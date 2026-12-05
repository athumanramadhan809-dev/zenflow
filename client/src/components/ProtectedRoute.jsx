import React from 'react';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/rbac';

export default function ProtectedRoute({
  requiredPermission,
  onUnauthorizedBack,
  children,
}) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="p-8 text-center text-xs font-medium text-slate-500">
        Checking session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-900">
          Authentication Required
        </p>
        <p className="text-xs text-slate-600">
          Please sign in to access this ZenFlow workspace view.
        </p>
      </div>
    );
  }

  if (requiredPermission && !hasPermission(role, requiredPermission)) {
    return (
      <div className="p-8 text-center space-y-3 bg-white rounded-xl border border-slate-200">
        <p className="text-sm font-bold text-[#1E3A8A]">
          Access Restricted (RBAC)
        </p>
        <p className="text-xs text-slate-600">
          Your current role (<span className="font-semibold">{role}</span>) does not
          have permission to view this section.
        </p>
        {onUnauthorizedBack && (
          <button
            type="button"
            onClick={onUnauthorizedBack}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Back to Dashboard
          </button>
        )}
      </div>
    );
  }

  return children;
}