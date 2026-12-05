import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { projectService } from '../../services/projectService';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import { hasPermission } from '../../utils/rbac';
import { formatDate, getPriorityBadgeClass } from '../../utils/formatters';

const COLUMNS = ['To Do', 'In Progress', 'Review', 'Done'];

function getTaskId(task) {
  return task?._id || task?.id;
}

export default function ProjectDetailsPage({ project, onBackToProjects }) {
  const { user, role } = useAuth();
  const { showToast, addNotification } = useNotification();

  const canAssignTask = hasPermission(role, 'assign_task');
  const canUpdateOwnTask = hasPermission(role, 'update_own_task');

  const projectId = project?._id || project?.id;

  const [tasks, setTasks] = useState([]);
  const [membersList, setMembersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const assignableMembers =
    project?.members && project.members.length > 0
      ? project.members
      : membersList.map((u) => ({
          id: u._id || u.id,
          fullName: u.fullName,
          email: u.email,
        }));

  const loadBoardData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, tasksRes] = await Promise.all([
        userService.getTeamMembers(),
        projectId
          ? projectService.getProjectTasks(projectId)
          : Promise.resolve({ tasks: [] }),
      ]);

      const realUsers = usersRes?.users || [];
      setMembersList(realUsers);

      const rawTasks = tasksRes?.tasks || [];
      const normalizedTasks = rawTasks.map((t) => {
        let assigneeName = 'Unassigned';
        let assigneeEmail = '';
        let assigneeId = '';

        if (typeof t.assignedTo === 'object' && t.assignedTo !== null) {
          assigneeId = t.assignedTo._id || t.assignedTo.id || '';
          assigneeName = t.assignedTo.fullName || 'Assigned Member';
          assigneeEmail = t.assignedTo.email || '';
        } else if (t.assignedTo) {
          assigneeId = t.assignedTo;
          const found = realUsers.find(
            (u) => (u._id || u.id) === t.assignedTo
          );
          if (found) {
            assigneeName = found.fullName;
            assigneeEmail = found.email;
          }
        }

        return {
          ...t,
          id: getTaskId(t),
          assigneeId,
          assigneeName,
          assigneeEmail,
        };
      });

      setTasks(normalizedTasks);
    } catch (err) {
      showToast(
        err?.message || 'Failed to load project tasks.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [projectId, showToast]);

  useEffect(() => {
    loadBoardData();
  }, [loadBoardData]);

  const sendAssignmentAlert = async (member, taskTitle) => {
    if (!member) return;
    addNotification({
      recipientEmail: member.email,
      recipientId: member.id,
      title: 'New Task Assigned',
      message: `You were assigned task "${taskTitle}" in "${
        project?.title || 'Project'
      }" by ${user?.fullName || role}.`,
    });
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!canAssignTask) {
      showToast(
        'Only Admin or Project Manager can create and assign tasks.',
        'error'
      );
      return;
    }

    if (!newTaskTitle.trim() || !projectId) return;

    const chosenMember = assignableMembers.find(
      (m) => (m.id || m._id) === newTaskAssigneeId
    );

    try {
      const res = await taskService.createTask({
        projectId,
        title: newTaskTitle.trim(),
        priority: newTaskPriority,
        assignedTo: chosenMember ? chosenMember.id || chosenMember._id : null,
        dueDate: newTaskDueDate || undefined,
        status: 'To Do',
      });

      const createdRaw = res?.task || {};
      const createdTask = {
        ...createdRaw,
        id: getTaskId(createdRaw) || `tsk-${Date.now()}`,
        title: createdRaw.title || newTaskTitle.trim(),
        priority: createdRaw.priority || newTaskPriority,
        status: createdRaw.status || 'To Do',
        dueDate: createdRaw.dueDate || newTaskDueDate,
        assigneeId: chosenMember ? chosenMember.id || chosenMember._id : '',
        assigneeName: chosenMember ? chosenMember.fullName : 'Unassigned',
        assigneeEmail: chosenMember ? chosenMember.email : '',
      };

      setTasks((prev) => [createdTask, ...prev]);

      if (chosenMember) {
        await sendAssignmentAlert(chosenMember, createdTask.title);
        showToast(
          `Task saved and alert sent to ${chosenMember.fullName}.`,
          'success'
        );
      } else {
        showToast('Task saved to database.', 'success');
      }

      setNewTaskTitle('');
      setNewTaskPriority('Medium');
      setNewTaskAssigneeId('');
      setNewTaskDueDate('');
    } catch (err) {
      showToast(err?.message || 'Failed to create task.', 'error');
    }
  };

  const handleReassignTask = async (task, nextAssigneeId) => {
    if (!canAssignTask) return;

    const taskId = getTaskId(task);
    const chosenMember = assignableMembers.find(
      (m) => (m.id || m._id) === nextAssigneeId
    );

    try {
      await taskService.updateTask(taskId, {
        assignedTo: chosenMember ? chosenMember.id || chosenMember._id : null,
      });

      setTasks((prev) =>
        prev.map((item) =>
          getTaskId(item) === taskId
            ? {
                ...item,
                assigneeId: chosenMember ? chosenMember.id || chosenMember._id : '',
                assigneeName: chosenMember ? chosenMember.fullName : 'Unassigned',
                assigneeEmail: chosenMember ? chosenMember.email : '',
              }
            : item
        )
      );

      if (chosenMember) {
        await sendAssignmentAlert(chosenMember, task.title);
        showToast(
          `Task assigned to ${chosenMember.fullName} and alert sent.`,
          'success'
        );
      }
    } catch (err) {
      showToast(err?.message || 'Failed to reassign task.', 'error');
    }
  };

  const handleCycleStatus = async (task) => {
    const isOwnTask =
      (task.assigneeEmail && task.assigneeEmail === user?.email) ||
      (task.assigneeId && task.assigneeId === (user?._id || user?.id));

    if (!canAssignTask && !(canUpdateOwnTask && isOwnTask)) {
      showToast(
        'You can only update the stage of tasks assigned to you.',
        'error'
      );
      return;
    }

    const taskId = getTaskId(task);
    const nextIndex = (COLUMNS.indexOf(task.status) + 1) % COLUMNS.length;
    const nextStatus = COLUMNS[nextIndex];

    try {
      await taskService.updateTaskStatus(taskId, nextStatus);

      setTasks((prev) =>
        prev.map((item) =>
          getTaskId(item) === taskId ? { ...item, status: nextStatus } : item
        )
      );
      showToast(`Task moved to "${nextStatus}".`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to update task status.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToProjects}
            className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline mb-1.5 inline-block cursor-pointer"
          >
            ← Back to Projects
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {project?.title || 'Project Task Board'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {project?.description ||
              'Track tasks, set due dates, assign team members, and move items across stages.'}
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1E3A8A] text-xs font-semibold">
          Status: {project?.status || 'In Progress'}
        </span>
      </div>

      {canAssignTask && (
        <form
          onSubmit={handleAddTask}
          className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <input
            type="text"
            required
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="New task title..."
            className="lg:col-span-2 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <select
            value={newTaskAssigneeId}
            onChange={(e) => setNewTaskAssigneeId(e.target.value)}
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">Assign to member...</option>
            {assignableMembers.map((m) => {
              const mId = m.id || m._id;
              return (
                <option key={mId} value={mId}>
                  {m.fullName}
                </option>
              );
            })}
          </select>

          <select
            value={newTaskPriority}
            onChange={(e) => setNewTaskPriority(e.target.value)}
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
            <option value="Urgent">Urgent</option>
          </select>

          <input
            type="date"
            value={newTaskDueDate}
            onChange={(e) => setNewTaskDueDate(e.target.value)}
            className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer"
          >
            + Add Task
          </button>
        </form>
      )}

      {loading ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          Loading tasks from database...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col);
            return (
              <div
                key={col}
                className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#1E3A8A]">
                    {col}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1E3A8A] text-xs font-bold">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnTasks.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      No tasks in {col}
                    </p>
                  ) : (
                    columnTasks.map((task) => {
                      const tId = getTaskId(task);
                      const isOwnTask =
                        (task.assigneeEmail &&
                          task.assigneeEmail === user?.email) ||
                        (task.assigneeId &&
                          task.assigneeId === (user?._id || user?.id));
                      const canMove =
                        canAssignTask || (canUpdateOwnTask && isOwnTask);

                      return (
                        <div
                          key={tId}
                          className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs ${getPriorityBadgeClass(
                                task.priority
                              )}`}
                            >
                              {task.priority}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Due: {formatDate(task.dueDate)}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-slate-900 leading-snug">
                            {task.title}
                          </p>

                          {canAssignTask ? (
                            <select
                              value={task.assigneeId || ''}
                              onChange={(e) =>
                                handleReassignTask(task, e.target.value)
                              }
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                            >
                              <option value="">Unassigned</option>
                              {assignableMembers.map((m) => {
                                const mId = m.id || m._id;
                                return (
                                  <option key={mId} value={mId}>
                                    {m.fullName}
                                  </option>
                                );
                              })}
                            </select>
                          ) : (
                            <p className="text-xs text-slate-600">
                              Assigned to:{' '}
                              <span className="font-semibold text-[#1E3A8A]">
                                {task.assigneeName}
                              </span>
                            </p>
                          )}

                          {canMove && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => handleCycleStatus(task)}
                                className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                              >
                                Move to next stage →
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}