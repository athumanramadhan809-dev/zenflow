import React, { useState } from 'react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export default function Navbar({ onLogout, onToggleSidebar }) {
  const { user, role } = useAuth();
  const { notifications, markAllAsReadForUser } = useNotification();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const userNotifications = Array.isArray(notifications) ? notifications : [];
  const unreadCount = userNotifications.filter((n) => !n.isRead).length;

  const handleToggleAlerts = () => {
    const nextState = !dropdownOpen;
    setDropdownOpen(nextState);
    if (nextState && unreadCount > 0) {
      markAllAsReadForUser?.(user);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 relative">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>
        )}
        <Logo size="md" />
      </div>

      <div className="flex items-center gap-4">
        {/* Alerts Dropdown Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={handleToggleAlerts}
            className="px-3.5 py-2 rounded-lg bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold hover:bg-blue-100 transition cursor-pointer flex items-center gap-1.5"
          >
            <span>Alerts</span>
            {unreadCount > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#2563EB] text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
                  Project &amp; Task Alerts
                </span>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(false)}
                  className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {userNotifications.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">
                    No alerts yet. You will be notified when added to a project, assigned a task, or when a project status changes.
                  </p>
                ) : (
                  userNotifications.map((item) => (
                    <div key={item.id} className="p-3.5 space-y-1 bg-white hover:bg-[#F8FAFC]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {item.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info & Role */}
        <div className="hidden sm:block text-right">
          <p className="text-xs font-semibold text-slate-900">
            {user?.fullName || 'ZenFlow User'}
          </p>
          <p className="text-[11px] font-medium text-[#2563EB]">
            {role || 'Member'}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="px-3.5 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#3B6EA5] text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
        >
          Logout
        </button>
      </div>
    </header>
  );
}