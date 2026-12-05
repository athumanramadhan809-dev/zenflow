import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { projectService } from '../../services/projectService';
import { userService } from '../../services/userService';
import { hasPermission } from '../../utils/rbac';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';

const STATUS_OPTIONS = ['Planned', 'In Progress', 'Completed', 'On Hold'];

function getId(item) {
  return item?._id || item?.id;
}

function normalizeMember(rawMember, realUsers = []) {
  if (!rawMember) return null;
  if (typeof rawMember === 'object') {
    const id = getId(rawMember);
    if (!id) return null;
    return {
      id,
      fullName: rawMember.fullName || 'Member',
      email: rawMember.email || '',
    };
  }
  const found = realUsers.find((u) => getId(u) === rawMember);
  if (!found) return null;
  return {
    id: getId(found),
    fullName: found.fullName,
    email: found.email,
  };
}

export default function ProjectsPage({ onOpenProject }) {
  const { user, role } = useAuth();
  const { showToast, addNotification } = useNotification();

  const canCreateProject = hasPermission(role, 'create_project');
  const canEditProject = hasPermission(role, 'edit_project');
  const canManageTrash = role === 'Admin' || role === 'Project Manager';

  const [allProjects, setAllProjects] = useState([]);
  const [membersList, setMembersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewTrash, setViewTrash] = useState(false);
  const [projectPendingTrash, setProjectPendingTrash] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    status: 'Planned',
    dueDate: '',
    assignedMemberId: '',
  });

  const [selectedMemberByProject, setSelectedMemberByProject] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [projectsRes, usersRes] = await Promise.all([
        projectService.getAllProjects(),
        userService.getTeamMembers(),
      ]);

      const realUsers = usersRes?.users || [];
      setMembersList(realUsers);

      const rawProjects = Array.isArray(projectsRes?.projects)
        ? projectsRes.projects
        : [];
      const normalized = rawProjects.map((prj) => ({
        ...prj,
        id: getId(prj),
        isDeleted: Boolean(prj.isDeleted),
        members: (Array.isArray(prj.members) ? prj.members : [])
          .map((m) => normalizeMember(m, realUsers))
          .filter(Boolean),
      }));

      setAllProjects(normalized);
    } catch (err) {
      showToast(err?.message || 'Failed to load projects.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeProjects = allProjects.filter((p) => !p.isDeleted);
  const trashedProjects = allProjects.filter((p) => p.isDeleted);
  const currentList = viewTrash ? trashedProjects : activeProjects;

  const filteredProjects = currentList.filter((prj) => {
    const matchesSearch =
      (prj.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (prj.description || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || prj.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!canCreateProject) {
      showToast('You do not have permission to create projects.', 'error');
      return;
    }

    const chosenMember = membersList.find(
      (m) => getId(m) === newProject.assignedMemberId
    );
    const memberIds = chosenMember ? [getId(chosenMember)] : [];

    try {
      const res = await projectService.createProject({
        title: newProject.title.trim(),
        description: newProject.description.trim(),
        status: newProject.status,
        dueDate: newProject.dueDate || undefined,
        members: memberIds,
        isDeleted: false,
      });

      const createdRaw = res?.project || {};
      const hydratedMembers =
        Array.isArray(createdRaw.members) && createdRaw.members.length > 0
          ? createdRaw.members
              .map((m) => normalizeMember(m, membersList))
              .filter(Boolean)
          : chosenMember
          ? [
              {
                id: getId(chosenMember),
                fullName: chosenMember.fullName,
                email: chosenMember.email,
              },
            ]
          : [];

      const createdProject = {
        ...createdRaw,
        id: getId(createdRaw) || `prj-${Date.now()}`,
        title: createdRaw.title || newProject.title.trim(),
        description: createdRaw.description || newProject.description.trim(),
        status: createdRaw.status || newProject.status,
        dueDate: createdRaw.dueDate || newProject.dueDate,
        isDeleted: false,
        members: hydratedMembers,
      };

      setAllProjects((prev) => [createdProject, ...prev]);

      if (chosenMember) {
        addNotification({
          recipientEmail: chosenMember.email,
          recipientId: getId(chosenMember),
          title: 'Added to Project',
          message: `You were added to project "${createdProject.title}" by ${
            user?.fullName || role
          }.`,
        });
      }

      setNewProject({
        title: '',
        description: '',
        status: 'Planned',
        dueDate: '',
        assignedMemberId: '',
      });
      setShowCreateForm(false);
      setViewTrash(false);
      showToast(`Project "${createdProject.title}" created.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to create project.', 'error');
    }
  };

  const handleStatusChange = async (project, nextStatus) => {
    if (!canEditProject) {
      showToast(
        'Only Admin or Project Manager can update project status.',
        'error'
      );
      return;
    }

    const prjId = getId(project);
    try {
      await projectService.updateProject(prjId, { status: nextStatus });

      setAllProjects((prev) =>
        prev.map((item) =>
          getId(item) === prjId ? { ...item, status: nextStatus } : item
        )
      );

      (project.members || []).forEach((m) => {
        addNotification({
          recipientEmail: m.email,
          recipientId: m.id,
          title: 'Project Status Changed',
          message: `"${project.title}" status is now ${nextStatus}.`,
        });
      });

      showToast(`Status changed to "${nextStatus}".`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to update project status.', 'error');
    }
  };

  const handleAddMemberToProject = async (project) => {
    if (!canEditProject) {
      showToast(
        'Only Admin or Project Manager can add project members.',
        'error'
      );
      return;
    }

    const prjId = getId(project);
    const chosenId = selectedMemberByProject[prjId];
    if (!chosenId) {
      showToast('Please select a member to add.', 'info');
      return;
    }

    const memberObj = membersList.find((m) => getId(m) === chosenId);
    if (!memberObj) return;

    const memberId = getId(memberObj);
    const currentMembers = project.members || [];
    if (currentMembers.some((m) => m.id === memberId)) {
      showToast(
        `${memberObj.fullName} is already assigned to this project.`,
        'info'
      );
      return;
    }

    const nextMembers = [
      ...currentMembers,
      { id: memberId, fullName: memberObj.fullName, email: memberObj.email },
    ];

    try {
      const res = await projectService.updateProject(prjId, {
        members: nextMembers.map((m) => m.id),
      });

      const updatedRaw = res?.project;
      const finalMembers =
        Array.isArray(updatedRaw?.members) && updatedRaw.members.length > 0
          ? updatedRaw.members
              .map((m) => normalizeMember(m, membersList))
              .filter(Boolean)
          : nextMembers;

      setAllProjects((prev) =>
        prev.map((item) =>
          getId(item) === prjId ? { ...item, members: finalMembers } : item
        )
      );

      addNotification({
        recipientEmail: memberObj.email,
        recipientId: memberId,
        title: 'Added to Project',
        message: `You were added to "${project.title}" by ${
          user?.fullName || role
        }.`,
      });

      setSelectedMemberByProject((prev) => ({ ...prev, [prjId]: '' }));
      showToast(`${memberObj.fullName} added to "${project.title}".`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to add member to project.', 'error');
    }
  };

  const confirmMoveToTrash = async () => {
    if (!projectPendingTrash || !canManageTrash) return;

    const project = projectPendingTrash;
    const prjId = getId(project);

    try {
      await projectService.updateProject(prjId, { isDeleted: true });
      setAllProjects((prev) =>
        prev.map((item) =>
          getId(item) === prjId ? { ...item, isDeleted: true } : item
        )
      );
      setProjectPendingTrash(null);
      showToast(`"${project.title}" moved to Trash.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to move project to Trash.', 'error');
    }
  };

  const handleRecoverProject = async (project) => {
    if (!canManageTrash) {
      showToast(
        'Only Admin or Project Manager can recover projects.',
        'error'
      );
      return;
    }

    const prjId = getId(project);
    try {
      await projectService.updateProject(prjId, { isDeleted: false });
      setAllProjects((prev) =>
        prev.map((item) =>
          getId(item) === prjId ? { ...item, isDeleted: false } : item
        )
      );
      showToast(`"${project.title}" recovered from Trash.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to recover project.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {projectPendingTrash && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Move Project to Trash?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Warning: Deleting{' '}
              <span className="font-semibold text-slate-900">
                &ldquo;{projectPendingTrash.title}&rdquo;
              </span>{' '}
              will move it to <strong>Trash</strong> (partially deleted in the
              database). You can recover it later from Trash.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setProjectPendingTrash(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmMoveToTrash}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Yes, Move to Trash
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {viewTrash ? 'Projects Trash' : 'Projects'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {viewTrash
              ? 'Partially deleted projects in database. Recover any item back to active projects.'
              : 'Manage projects, status, team assignments, and open task boards.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canManageTrash && (
            <button
              type="button"
              onClick={() => setViewTrash((prev) => !prev)}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                viewTrash
                  ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                  : 'bg-white text-[#1E3A8A] border-slate-300 hover:bg-slate-50'
              }`}
            >
              {viewTrash
                ? `Back to Projects (${activeProjects.length})`
                : `Trash (${trashedProjects.length})`}
            </button>
          )}

          {!viewTrash && canCreateProject && (
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-semibold tracking-wide transition cursor-pointer"
            >
              {showCreateForm ? 'Close Form' : '+ Create Project'}
            </button>
          )}
        </div>
      </div>

      {!viewTrash && showCreateForm && canCreateProject && (
        <form
          onSubmit={handleCreateProject}
          className="bg-white rounded-xl p-6 border border-[#2563EB]/30 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wider">
            New Project Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Project Title"
              value={newProject.title}
              onChange={(e) =>
                setNewProject((p) => ({ ...p, title: e.target.value }))
              }
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <select
              value={newProject.status}
              onChange={(e) =>
                setNewProject((p) => ({ ...p, status: e.target.value }))
              }
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Short Description"
              value={newProject.description}
              onChange={(e) =>
                setNewProject((p) => ({ ...p, description: e.target.value }))
              }
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <select
              value={newProject.assignedMemberId}
              onChange={(e) =>
                setNewProject((p) => ({
                  ...p,
                  assignedMemberId: e.target.value,
                }))
              }
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="">Assign Member (Optional)</option>
              {membersList.map((m) => {
                const mId = getId(m);
                return (
                  <option key={mId} value={mId}>
                    {m.fullName} ({m.role})
                  </option>
                );
              })}
            </select>

            <input
              type="date"
              value={newProject.dueDate}
              onChange={(e) =>
                setNewProject((p) => ({ ...p, dueDate: e.target.value }))
              }
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#1E3A8A] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer"
            >
              Save Project
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            viewTrash ? 'Search trashed projects...' : 'Search projects...'
          }
          className="flex-1 bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          Loading projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200/80 text-center text-sm text-slate-500">
          {viewTrash ? 'Trash is empty.' : 'No projects found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((prj) => {
            const prjId = getId(prj);
            return (
              <div
                key={prjId}
                className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    {!viewTrash && canEditProject ? (
                      <select
                        value={prj.status}
                        onChange={(e) => handleStatusChange(prj, e.target.value)}
                        aria-label={`Status for ${prj.title}`}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${getStatusBadgeClass(
                          prj.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusBadgeClass(
                          prj.status
                        )}`}
                      >
                        {prj.status}
                      </span>
                    )}

                    <span className="text-xs text-slate-500">
                      Due: {formatDate(prj.dueDate)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">
                    {prj.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {prj.description}
                  </p>

                  <div className="pt-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Members ({prj.members?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(prj.members || []).length === 0 ? (
                        <span className="text-xs text-slate-400">
                          No members yet
                        </span>
                      ) : (
                        prj.members.map((m) => (
                          <span
                            key={m.id || m.email}
                            className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1E3A8A] text-xs font-medium"
                          >
                            {m.fullName}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  {!viewTrash && canEditProject && (
                    <div className="pt-2 flex items-center gap-2">
                      <select
                        value={selectedMemberByProject[prjId] || ''}
                        onChange={(e) =>
                          setSelectedMemberByProject((prev) => ({
                            ...prev,
                            [prjId]: e.target.value,
                          }))
                        }
                        className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      >
                        <option value="">Add member...</option>
                        {membersList.map((m) => {
                          const mId = getId(m);
                          return (
                            <option key={mId} value={mId}>
                              {m.fullName}
                            </option>
                          );
                        })}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAddMemberToProject(prj)}
                        className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-blue-100 text-[#1E3A8A] text-xs font-semibold transition cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  {viewTrash ? (
                    canManageTrash && (
                      <button
                        type="button"
                        onClick={() => handleRecoverProject(prj)}
                        className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                      >
                        Recover Project
                      </button>
                    )
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenProject?.(prj)}
                        className="px-4 py-2 rounded-lg bg-[#3B6EA5] hover:bg-[#1E3A8A] text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                      >
                        Open Board
                      </button>

                      {canManageTrash && (
                        <button
                          type="button"
                          onClick={() => setProjectPendingTrash(prj)}
                          className="px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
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
}