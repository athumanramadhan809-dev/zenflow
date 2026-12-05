import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import {
  formatDate,
  getPriorityBadgeClass,
  getStatusBadgeClass,
} from '../../utils/formatters';

const STATUS_OPTIONS = ['To Do', 'In Progress', 'Review', 'Done'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Urgent'];

function getEntityId(item) {
  return item?._id || item?.id || '';
}

function getTaskAssigneeId(task) {
  if (!task?.assignedTo) return '';
  if (typeof task.assignedTo === 'object') {
    return getEntityId(task.assignedTo);
  }
  return String(task.assignedTo);
}

function getTaskAssigneeEmail(task) {
  if (typeof task?.assignedTo === 'object' && task.assignedTo?.email) {
    return String(task.assignedTo.email).trim().toLowerCase();
  }
  return '';
}

export default function MyTasksPage() {
  const { user, role } = useAuth();
  const { showToast } = useNotification();

  const isAdmin = role === 'Admin';
  const currentUserId = getEntityId(user);
  const currentUserEmail = (user?.email || '').trim().toLowerCase();

  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tasksRes, usersRes] = await Promise.all([
        taskService.getMyTasks(),
        userService.getTeamMembers(),
      ]);

      const rawTasks = (tasksRes?.tasks || []).filter((t) => !t.isDeleted);
      const rawUsers = Array.isArray(usersRes?.users) ? usersRes.users : [];

      const normalizedTasks = rawTasks.map((t) => ({
        ...t,
        id: getEntityId(t),
        projectTitle:
          typeof t.projectId === 'object' && t.projectId !== null
            ? t.projectId.title
            : 'Project',
      }));

      setTasks(normalizedTasks);
      setMembers(rawUsers);
    } catch (err) {
      showToast(
        err?.message || 'Failed to load users and tasks.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (task, nextStatus) => {
    if (!isAdmin) {
      showToast('Only Admin can change task status.', 'error');
      return;
    }

    const tId = getEntityId(task);
    try {
      await taskService.updateTaskStatus(tId, nextStatus);
      setTasks((prev) =>
        prev.map((item) =>
          getEntityId(item) === tId ? { ...item, status: nextStatus } : item
        )
      );
      showToast(`Task status set to "${nextStatus}".`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to update status.', 'error');
    }
  };

  const handlePriorityChange = async (task, nextPriority) => {
    if (!isAdmin) {
      showToast('Only Admin can change task priority.', 'error');
      return;
    }

    const tId = getEntityId(task);
    try {
      await taskService.updateTask(tId, { priority: nextPriority });
      setTasks((prev) =>
        prev.map((item) =>
          getEntityId(item) === tId ? { ...item, priority: nextPriority } : item
        )
      );
      showToast(`Task priority set to "${nextPriority}".`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to update priority.', 'error');
    }
  };

  const userGroups = (() => {
    const map = new Map();

    members.forEach((m) => {
      const mId = getEntityId(m);
      const mEmail = (m.email || '').trim().toLowerCase();
      const key = mId || mEmail;
      if (!key) return;
      map.set(key, {
        key,
        id: mId,
        fullName: m.fullName || 'Team Member',
        email: m.email || '',
        role: m.role || 'Member',
        tasks: [],
      });
    });

    if (currentUserId || currentUserEmail) {
      const selfKey = currentUserId || currentUserEmail;
      if (!map.has(selfKey)) {
        map.set(selfKey, {
          key: selfKey,
          id: currentUserId,
          fullName: user?.fullName || 'Current User',
          email: user?.email || '',
          role: role || 'Member',
          tasks: [],
        });
      }
    }

    const allGroups = Array.from(map.values());

    tasks.forEach((task) => {
      const assigneeId = getTaskAssigneeId(task);
      const assigneeEmail = getTaskAssigneeEmail(task);

      const matchedGroup = allGroups.find(
        (g) =>
          (assigneeId && g.id && g.id === assigneeId) ||
          (assigneeEmail &&
            g.email &&
            g.email.trim().toLowerCase() === assigneeEmail)
      );

      if (matchedGroup) {
        matchedGroup.tasks.push(task);
      }
    });

    return allGroups;
  })();

  const unassignedTasks = tasks.filter((task) => {
    const assigneeId = getTaskAssigneeId(task);
    const assigneeEmail = getTaskAssigneeEmail(task);
    return !assigneeId && !assigneeEmail;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            My Tasks
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isAdmin
              ? 'Each user and their assigned tasks. Admin can update status and priority.'
              : 'Each user and their assigned tasks (viewer mode for status and priority).'}
          </p>
        </div>

        {!isAdmin && (
          <span className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold">
            Viewer Only ({role})
          </span>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          Loading users and tasks...
        </div>
      ) : userGroups.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          No users found in the system yet.
        </div>
      ) : (
        <div className="space-y-4">
          {userGroups.map((group) => {
            const isCurrentUser =
              (currentUserId && group.id && group.id === currentUserId) ||
              (currentUserEmail &&
                group.email &&
                group.email.trim().toLowerCase() === currentUserEmail);

            return (
              <div
                key={group.key}
                className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-bold text-slate-900">
                      {group.fullName}
                    </h2>
                    {isCurrentUser && (
                      <span className="px-2 py-0.5 rounded bg-[#2563EB] text-white text-[10px] font-semibold uppercase tracking-wider">
                        You
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold">
                      {group.role}
                    </span>
                  </div>

                  <span className="text-xs font-medium text-slate-500">
                    {group.tasks.length}{' '}
                    {group.tasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                {group.tasks.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500 bg-[#F8FAFC] border border-slate-200/70 rounded-lg px-4 py-3">
                    {isCurrentUser
                      ? 'You do not have any task assigned yet.'
                      : `${group.fullName} does not have any task assigned yet.`}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {group.tasks.map((task) => {
                      const tId = getEntityId(task);
                      return (
                        <div
                          key={tId}
                          className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-[#2563EB]">
                              {task.projectTitle}
                            </p>
                            <h3 className="text-sm font-bold text-slate-900">
                              {task.title}
                            </h3>
                            <p className="text-xs text-slate-500">
                              Due: {formatDate(task.dueDate)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            {isAdmin ? (
                              <>
                                <select
                                  value={task.priority || 'Medium'}
                                  onChange={(e) =>
                                    handlePriorityChange(task, e.target.value)
                                  }
                                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-white cursor-pointer"
                                >
                                  {PRIORITY_OPTIONS.map((p) => (
                                    <option key={p} value={p}>
                                      {p}
                                    </option>
                                  ))}
                                </select>

                                <select
                                  value={task.status || 'To Do'}
                                  onChange={(e) =>
                                    handleStatusChange(task, e.target.value)
                                  }
                                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-[#EFF6FF] text-[#1E3A8A] cursor-pointer"
                                >
                                  {STATUS_OPTIONS.map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </>
                            ) : (
                              <>
                                <span
                                  className={`text-xs ${getPriorityBadgeClass(
                                    task.priority
                                  )}`}
                                >
                                  {task.priority || 'Medium'}
                                </span>
                                <span
                                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusBadgeClass(
                                    task.status
                                  )}`}
                                >
                                  {task.status || 'To Do'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {unassignedTasks.length > 0 && (
            <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">
                  Unassigned Tasks
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {unassignedTasks.length}{' '}
                  {unassignedTasks.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>

              <div className="space-y-2.5">
                {unassignedTasks.map((task) => {
                  const tId = getEntityId(task);
                  return (
                    <div
                      key={tId}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#2563EB]">
                          {task.projectTitle}
                        </p>
                        <h3 className="text-sm font-bold text-slate-900">
                          {task.title}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Due: {formatDate(task.dueDate)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {isAdmin ? (
                          <>
                            <select
                              value={task.priority || 'Medium'}
                              onChange={(e) =>
                                handlePriorityChange(task, e.target.value)
                              }
                              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-white cursor-pointer"
                            >
                              {PRIORITY_OPTIONS.map((p) => (
                                <option key={p} value={p}>
                                  {p}
                                </option>
                              ))}
                            </select>

                            <select
                              value={task.status || 'To Do'}
                              onChange={(e) =>
                                handleStatusChange(task, e.target.value)
                              }
                              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold bg-[#EFF6FF] text-[#1E3A8A] cursor-pointer"
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </>
                        ) : (
                          <>
                            <span
                              className={`text-xs ${getPriorityBadgeClass(
                                task.priority
                              )}`}
                            >
                              {task.priority || 'Medium'}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusBadgeClass(
                                task.status
                              )}`}
                            >
                              {task.status || 'To Do'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}