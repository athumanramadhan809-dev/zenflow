import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { projectService } from '../../services/projectService';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';

export default function DashboardPage({ onNavigate }) {
  const { user, role } = useAuth();
  const { showToast } = useNotification();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [membersCount, setMembersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [projectsRes, tasksRes, usersRes] = await Promise.all([
        projectService.getAllProjects(),
        taskService.getMyTasks(),
        userService.getTeamMembers(),
      ]);

      const activeProjects = (projectsRes?.projects || []).filter(
        (p) => !p.isDeleted
      );
      const activeTasks = (tasksRes?.tasks || []).filter((t) => !t.isDeleted);
      const usersList = usersRes?.users || [];

      setProjects(activeProjects);
      setTasks(activeTasks);
      setMembersCount(usersList.length);
    } catch (err) {
      showToast(
        err?.message || 'Failed to load dashboard data from system.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const completedTasksCount = tasks.filter((t) => t.status === 'Done').length;
  const openTasksCount = tasks.filter((t) => t.status !== 'Done').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Welcome back, {user?.fullName || 'User'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live workspace overview for your role ({role || 'Member'}).
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('projects')}
          className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer"
        >
          View Projects
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Active Projects
          </p>
          <p className="text-2xl font-bold text-[#1E3A8A] mt-2">
            {loading ? '—' : projects.length}
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Open Tasks
          </p>
          <p className="text-2xl font-bold text-[#2563EB] mt-2">
            {loading ? '—' : openTasksCount}
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Completed Tasks
          </p>
          <p className="text-2xl font-bold text-[#0F172A] mt-2">
            {loading ? '—' : completedTasksCount}
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Team Members
          </p>
          <p className="text-2xl font-bold text-[#3B6EA5] mt-2">
            {loading ? '—' : membersCount}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1E3A8A]">
            Recent Projects
          </h2>
          <button
            type="button"
            onClick={() => onNavigate?.('projects')}
            className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            All Projects →
          </button>
        </div>

        {loading ? (
          <p className="text-xs text-slate-400 py-4">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            No projects created yet in the workspace.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {projects.slice(0, 5).map((prj) => (
              <div
                key={prj._id || prj.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {prj.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    Due: {formatDate(prj.dueDate)}
                  </p>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusBadgeClass(
                    prj.status
                  )}`}
                >
                  {prj.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}