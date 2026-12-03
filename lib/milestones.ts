import type { Milestone as ApiMilestone, MilestoneStatusBody } from '@/app/lib/api/contract';

export type MilestoneStatus = 'pending' | 'active' | 'done';

export interface Milestone {
  /** The API's milestone id. */
  id: string;
  title: string;
  /** Display-ready target month, e.g. "Mar 2027". */
  date: string;
  status: MilestoneStatus;
}

export const milestoneStatuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'In progress' },
  { value: 'done', label: 'Completed' },
] as const;

export function summarizeMilestones(milestones: readonly Milestone[]) {
  const counts = { done: 0, active: 0, pending: 0 };
  for (const milestone of milestones) counts[milestone.status]++;
  return {
    ...counts,
    total: milestones.length,
    percent: milestones.length ? Math.round(counts.done / milestones.length * 100) : 0,
  };
}

// ---- conversion to and from the API ----------------------------------------------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2027-03" → "Mar 2027". */
function formatTargetMonth(target: string): string {
  const [year, month] = target.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** "Mar 2027", "March 2027" or "2027-03" → "2027-03". `null` when it isn't a month. */
export function parseTargetMonth(input: string): string | null {
  const text = input.trim();
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(text)) return text;

  const match = /^([a-z]{3,})\.?\s+(\d{4})$/i.exec(text);
  if (!match) return null;
  const month = MONTHS.findIndex((name) => name.toLowerCase() === match[1].slice(0, 3).toLowerCase());
  return month === -1 ? null : `${match[2]}-${String(month + 1).padStart(2, '0')}`;
}

const STATUS_FROM_API: Record<ApiMilestone['status']['kind'], MilestoneStatus> = {
  completed: 'done',
  in_progress: 'active',
  pending: 'pending',
};

export function toApiStatus(status: MilestoneStatus): MilestoneStatusBody {
  switch (status) {
    case 'done':
      return { kind: 'completed' };
    case 'active':
      return { kind: 'in_progress' };
    case 'pending':
      return { kind: 'pending' };
  }
}

export function fromApiMilestone(milestone: ApiMilestone): Milestone {
  return {
    id: milestone.id,
    title: milestone.title,
    date: formatTargetMonth(milestone.target),
    status: STATUS_FROM_API[milestone.status.kind],
  };
}
