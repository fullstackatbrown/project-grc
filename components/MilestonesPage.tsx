'use client';

import { useState, type FormEvent } from 'react';
import { dashboardApi, DashboardApiError } from '@/app/lib/api/client';
import {
  fromApiMilestone,
  milestoneStatuses,
  parseTargetMonth,
  summarizeMilestones,
  toApiStatus,
  type Milestone,
  type MilestoneStatus,
} from '../lib/milestones';

const statusColors: Record<MilestoneStatus, string> = {
  done: 'bg-[#2ab4c0]',
  active: 'bg-[#1a3a6b]',
  pending: 'bg-[#e2e6ef]',
};

interface Props {
  initialMilestones: Milestone[];
}

export default function MilestonesPage({ initialMilestones }: Props) {
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<MilestoneStatus>('pending');

  const summary = summarizeMilestones(milestones);
  const doneDeg = summary.total ? (summary.done / summary.total) * 360 : 0;
  const activeDeg = summary.total ? ((summary.done + summary.active) / summary.total) * 360 : 0;

  function handleOpenNew() {
    setEditingId(null);
    setTitle('');
    setDate('');
    setStatus('pending');
    setShowModal(true);
  }

  function handleOpenEdit(item: Milestone) {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setStatus(item.status);
    setShowModal(true);
  }

  /** Runs one API change, then reloads the list. Shows the error and returns false if it failed. */
  async function save(change: () => Promise<unknown>): Promise<boolean> {
    try {
      await change();
      setMilestones((await dashboardApi.milestones.list()).map(fromApiMilestone));
      return true;
    } catch (err) {
      window.alert(err instanceof DashboardApiError ? err.message : 'Something went wrong, try again.');
      return false;
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date.trim()) return;

    const target = parseTargetMonth(date);
    if (!target) {
      window.alert('Enter the target date as a month, like "Mar 2027".');
      return;
    }

    const body = { title: title.trim(), target, status: toApiStatus(status) };
    const saved = await save(() =>
      editingId !== null ? dashboardApi.milestones.update(editingId, body) : dashboardApi.milestones.create(body)
    );
    if (saved) setShowModal(false);
  }

  function handleMarkDone(id: string) {
    void save(() => dashboardApi.milestones.markDone(id));
  }

  function handleDelete(id: string) {
    void save(() => dashboardApi.milestones.remove(id));
  }

  return (
    <div>
      <h1 className="mb-5 font-serif text-[26px] leading-tight font-semibold tracking-normal text-[#1a3a6b]">Goals &amp; Milestones</h1>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        {/* Completion Ring Card */}
        <div className="min-w-0 rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h2 className="m-0 text-sm leading-normal font-semibold tracking-normal text-slate-800">Completion Ring</h2>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 p-6">
            <div
              className="grid size-32 shrink-0 place-items-center rounded-full p-3.5"
              style={{
                background: `conic-gradient(#2ab4c0 0deg ${doneDeg}deg, #1a3a6b ${doneDeg}deg ${activeDeg}deg, #e2e6ef ${activeDeg}deg 360deg)`,
              }}
            >
              <div className="flex size-full flex-col items-center justify-center rounded-full bg-white">
                <strong className="font-serif text-[26px] leading-tight text-[#1a3a6b]">{summary.percent}%</strong>
                <span className="font-mono text-[9px] text-slate-500 uppercase">Complete</span>
              </div>
            </div>

            <ul className="min-w-[145px] space-y-2 text-[13px]">
              {milestoneStatuses.map((s) => (
                <li key={s.value} className="flex items-center gap-2">
                  <span className={`size-2.5 shrink-0 rounded-full ${statusColors[s.value]}`} />
                  <span>{s.label}</span>
                  <strong className="ml-auto font-mono text-xs text-slate-500">{summary[s.value]}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Status Bars Card */}
        <div className="min-w-0 rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h2 className="m-0 text-sm leading-normal font-semibold tracking-normal text-slate-800">Status Breakdown</h2>
          </div>
          <div className="space-y-3.5 p-5">
            {milestoneStatuses.map((s) => {
              const pct = summary.total ? (summary[s.value] / summary.total) * 100 : 0;
              return (
                <div className="space-y-1" key={s.value}>
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span>{s.label}</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {summary[s.value]} of {summary.total}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded bg-slate-100">
                    <div className={`h-full rounded ${statusColors[s.value]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main List Card */}
      <div className="min-w-0 rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 className="m-0 text-sm leading-normal font-semibold tracking-normal text-slate-800">Milestone Tracker</h2>
          <button className="cursor-pointer rounded bg-[#2ab4c0] px-4 py-2 text-sm font-medium text-[#0f3540] hover:bg-[#239eaa]" onClick={handleOpenNew}>
            + Add Milestone
          </button>
        </div>

        {milestones.length === 0 ? (
          <div className="px-5 py-10 text-center text-slate-500">
            <h3 className="text-sm leading-normal font-semibold tracking-normal">No milestones yet</h3>
            <p className="mt-1 text-sm leading-normal tracking-normal">Add your first milestone to start tracking progress.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {milestones.map((m) => (
              <li className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-slate-50" key={m.id}>
                <span className={`size-2.5 shrink-0 rounded-full ${statusColors[m.status]}`} />
                <button className="group min-w-0 flex-1 cursor-pointer text-left [overflow-wrap:anywhere]" onClick={() => handleOpenEdit(m)}>
                  <span className="block text-sm font-medium text-slate-900 group-hover:underline">{m.title}</span>
                  <span className="mt-0.5 block font-mono text-[11px] text-slate-500">
                    {m.date} · {milestoneStatuses.find((s) => s.value === m.status)?.label}
                  </span>
                </button>

                <div className="flex shrink-0 gap-1.5">
                  {m.status !== 'done' && (
                    <button className="cursor-pointer rounded bg-[#2ab4c0] px-2.5 py-1.5 text-xs text-[#0f3540] hover:bg-[#239eaa]" onClick={() => handleMarkDone(m.id)}>
                      Mark Done
                    </button>
                  )}
                  <button className="cursor-pointer rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-700 hover:text-white" onClick={() => handleDelete(m.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setShowModal(false)}>
          <div className="max-h-full w-full max-w-[460px] overflow-y-auto rounded-xl bg-white p-6 shadow-lg sm:p-7" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <h2 className="mb-5 font-serif text-2xl leading-tight tracking-normal text-[#1a3a6b]">
                {editingId !== null ? 'Edit Milestone' : 'Add Milestone'}
              </h2>

              <label htmlFor="milestone-title" className="mb-1.5 block font-mono text-[11px] text-slate-500 uppercase">Milestone Title</label>
              <input
                id="milestone-title"
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Reach 50 members"
              />

              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="milestone-date" className="mb-1.5 block font-mono text-[11px] text-slate-500 uppercase">Target Date</label>
                  <input
                    id="milestone-date"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    placeholder="e.g. Mar 2027"
                  />
                </div>
                <div>
                  <label htmlFor="milestone-status" className="mb-1.5 block font-mono text-[11px] text-slate-500 uppercase">Status</label>
                  <select
                    id="milestone-status"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as MilestoneStatus)}
                  >
                    {milestoneStatuses.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  className="cursor-pointer rounded border border-slate-200 bg-slate-100 px-4 py-2 text-sm text-slate-700 hover:bg-slate-200"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="cursor-pointer rounded bg-[#2ab4c0] px-4 py-2 text-sm font-medium text-[#0f3540] hover:bg-[#239eaa]">
                  Save {editingId !== null ? 'Changes' : 'Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
