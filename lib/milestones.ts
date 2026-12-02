export type MilestoneStatus = 'pending' | 'active' | 'done';

export interface Milestone {
  id: number;
  title: string;
  /** Display-ready target date, matching the existing dashboard. */
  date: string;
  status: MilestoneStatus;
}

export const milestoneStatuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'In progress' },
  { value: 'done', label: 'Completed' },
] as const;

/** Demo records from the supplied dashboard source; replace with API data later. */
export const sampleMilestones: Milestone[] = [
  { id: 1, title: 'Club founding & registration', date: 'Sep 2024', status: 'done' },
  { id: 2, title: 'First client project delivered', date: 'Dec 2024', status: 'done' },
  { id: 3, title: 'Reach 40 members', date: 'Mar 2026', status: 'active' },
  { id: 4, title: '5 active client projects', date: 'May 2026', status: 'pending' },
  { id: 5, title: 'Launch annual impact report', date: 'Aug 2026', status: 'pending' },
];

export function summarizeMilestones(milestones: readonly Milestone[]) {
  const counts = { done: 0, active: 0, pending: 0 };
  for (const milestone of milestones) counts[milestone.status]++;
  return {
    ...counts,
    total: milestones.length,
    percent: milestones.length ? Math.round(counts.done / milestones.length * 100) : 0,
  };
}
