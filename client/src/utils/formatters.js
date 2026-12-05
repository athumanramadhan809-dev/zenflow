export function formatDate(dateInput) {
  if (!dateInput) return 'No due date';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ZF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getStatusBadgeClass(status = '') {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'done':
      return 'bg-blue-100 text-[#1E3A8A] border-blue-200';
    case 'in progress':
    case 'review':
      return 'bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/30';
    case 'on hold':
      return 'bg-slate-200 text-slate-700 border-slate-300';
    default:
      return 'bg-slate-100 text-[#3B6EA5] border-slate-200';
  }
}

export function getPriorityBadgeClass(priority = '') {
  switch (priority.toLowerCase()) {
    case 'urgent':
    case 'high':
      return 'text-[#1E3A8A] font-bold';
    case 'medium':
      return 'text-[#2563EB] font-semibold';
    default:
      return 'text-slate-600 font-medium';
  }
}