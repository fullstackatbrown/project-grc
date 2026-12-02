'use client';

import { useState, type FormEvent } from 'react';
import {
  milestoneStatuses,
  sampleMilestones,
  summarizeMilestones,
  type Milestone,
  type MilestoneStatus,
} from '../lib/milestones';
import Button from '@/app/dashboard/components/Button';
import Card from '@/app/dashboard/components/Card';
import EmptyState from '@/app/dashboard/components/EmptyState';
import Field, { Input, Select } from '@/app/dashboard/components/Field';
import Modal from '@/app/dashboard/components/Modal';
import PageHeader from '@/app/dashboard/components/PageHeader';

const statusColors: Record<MilestoneStatus, string> = {
  done: 'bg-grc-teal',
  active: 'bg-grc-navy',
  pending: 'bg-grc-border',
};

interface Props {
  initialMilestones?: Milestone[];
}

export default function MilestonesPage({ initialMilestones = sampleMilestones }: Props) {
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date.trim()) return;

    if (editingId !== null) {
      setMilestones(
        milestones.map((m) =>
          m.id === editingId ? { ...m, title: title.trim(), date: date.trim(), status } : m
        )
      );
    } else {
      setMilestones([
        ...milestones,
        { id: Date.now(), title: title.trim(), date: date.trim(), status },
      ]);
    }
    setShowModal(false);
  }

  function handleMarkDone(id: number) {
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, status: 'done' } : m)));
  }

  function handleDelete(id: number) {
    setMilestones(milestones.filter((m) => m.id !== id));
  }

  return (
    <div>
      <PageHeader title="Goals and milestones" />

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title="Completion">
          <div className="flex flex-wrap items-center justify-center gap-6 p-6">
            <div
              className="grid size-32 shrink-0 place-items-center rounded-full p-3.5"
              style={{
                background: `conic-gradient(var(--color-grc-teal) 0deg ${doneDeg}deg, var(--color-grc-navy) ${doneDeg}deg ${activeDeg}deg, var(--color-grc-border) ${activeDeg}deg 360deg)`,
              }}
            >
              <div className="flex size-full flex-col items-center justify-center rounded-full bg-white">
                <strong className="text-[26px] leading-tight font-bold text-grc-navy tabular-nums">{summary.percent}%</strong>
                <span className="text-xs text-grc-muted">complete</span>
              </div>
            </div>

            <ul className="min-w-[145px] space-y-2 text-[13px]">
              {milestoneStatuses.map((s) => (
                <li key={s.value} className="flex items-center gap-2">
                  <span className={`size-2.5 shrink-0 rounded-full ${statusColors[s.value]}`} />
                  <span>{s.label}</span>
                  <strong className="ml-auto text-xs text-grc-muted tabular-nums">{summary[s.value]}</strong>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card title="Status breakdown">
          <div className="space-y-3.5 p-5">
            {milestoneStatuses.map((s) => {
              const pct = summary.total ? (summary[s.value] / summary.total) * 100 : 0;
              return (
                <div className="space-y-1" key={s.value}>
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span>{s.label}</span>
                    <span className="text-xs text-grc-muted tabular-nums">
                      {summary[s.value]} of {summary.total}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded bg-grc-bg">
                    <div className={`h-full rounded ${statusColors[s.value]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card title="Milestone tracker" action={<Button onClick={handleOpenNew}>Add milestone</Button>}>
        {milestones.length === 0 ? (
          <EmptyState>No milestones yet. Add your first one to start tracking progress.</EmptyState>
        ) : (
          <ul className="divide-y divide-grc-border">
            {milestones.map((m) => (
              <li className="flex flex-wrap items-center gap-3 px-5.5 py-4 hover:bg-grc-hover" key={m.id}>
                <span className={`size-2.5 shrink-0 rounded-full ${statusColors[m.status]}`} />
                <button
                  className="group min-w-0 flex-1 cursor-pointer text-left [overflow-wrap:anywhere]"
                  onClick={() => handleOpenEdit(m)}
                >
                  <span className="block text-sm font-bold text-grc-text group-hover:text-grc-navy">{m.title}</span>
                  <span className="mt-0.5 block text-xs text-grc-muted">
                    {m.date}, {milestoneStatuses.find((s) => s.value === m.status)?.label.toLowerCase()}
                  </span>
                </button>

                <div className="flex shrink-0 gap-1.5">
                  {m.status !== 'done' && (
                    <Button variant="secondary" size="sm" onClick={() => handleMarkDone(m.id)}>
                      Mark done
                    </Button>
                  )}
                  <Button variant="danger" size="sm" onClick={() => handleDelete(m.id)} aria-label={`Delete ${m.title}`}>
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {showModal && (
        <Modal title={editingId !== null ? 'Edit milestone' : 'Add milestone'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Field label="Milestone title" htmlFor="milestone-title">
              <Input
                id="milestone-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Reach 50 members"
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Target date" htmlFor="milestone-date">
                <Input
                  id="milestone-date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  placeholder="e.g. Mar 2027"
                />
              </Field>
              <Field label="Status" htmlFor="milestone-status">
                <Select
                  id="milestone-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as MilestoneStatus)}
                >
                  {milestoneStatuses.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingId !== null ? 'Save changes' : 'Add milestone'}</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
