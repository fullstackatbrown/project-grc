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
import ConfirmModal from '@/app/dashboard/components/ConfirmModal';
import EmptyState from '@/app/dashboard/components/EmptyState';
import Field, { Input, Select } from '@/app/dashboard/components/Field';
import Modal from '@/app/dashboard/components/Modal';
import PageHeader from '@/app/dashboard/components/PageHeader';
import PieChart from '@/app/dashboard/components/PieChart';
import { CHART_COLORS } from '@/app/dashboard/components/chartColors';

const statusColors = Object.fromEntries(
  milestoneStatuses.map((s, i) => [s.value, CHART_COLORS[i]]),
) as Record<MilestoneStatus, string>;

interface Props {
  initialMilestones?: Milestone[];
}

export default function MilestonesPage({ initialMilestones = sampleMilestones }: Props) {
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Milestone | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<MilestoneStatus>('pending');

  const summary = summarizeMilestones(milestones);
  const slices = milestoneStatuses
    .filter((s) => summary[s.value] > 0)
    .map((s) => ({ key: s.value, label: s.label, value: summary[s.value], color: statusColors[s.value] }));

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

  function handleStatusChange(id: number, next: MilestoneStatus) {
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, status: next } : m)));
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    setMilestones(milestones.filter((m) => m.id !== pendingDelete.id));
    setPendingDelete(null);
  }

  return (
    <div>
      <PageHeader title="Milestones" />

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card title="Completion">
          {slices.length === 0 ? (
            <EmptyState>No milestones yet.</EmptyState>
          ) : (
            <PieChart slices={slices} formatValue={(count) => String(count)} ariaLabel="Milestones by status" />
          )}
        </Card>
      </div>

      <Card title="Milestone tracker" action={<Button onClick={handleOpenNew}>Add milestone</Button>}>
        {milestones.length === 0 ? (
          <EmptyState>No milestones yet. Add your first one to start tracking progress.</EmptyState>
        ) : (
          <ul className="divide-y divide-grc-border">
            {milestones.map((m) => (
              <li className="flex flex-wrap items-center gap-3 px-5.5 py-4 hover:bg-grc-hover" key={m.id}>
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: statusColors[m.status] }} />
                <button
                  className="group min-w-0 flex-1 cursor-pointer text-left [overflow-wrap:anywhere]"
                  onClick={() => handleOpenEdit(m)}
                >
                  <span className="block text-sm font-bold text-grc-text group-hover:text-grc-navy">{m.title}</span>
                  <span className="mt-0.5 block text-xs text-grc-muted">{m.date}</span>
                </button>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Select
                    inline
                    aria-label={`Status of ${m.title}`}
                    value={m.status}
                    onChange={(e) => handleStatusChange(m.id, e.target.value as MilestoneStatus)}
                  >
                    {milestoneStatuses.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </Select>
                  <Button variant="danger" size="sm" onClick={() => setPendingDelete(m)} aria-label={`Delete ${m.title}`}>
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {pendingDelete && (
        <ConfirmModal
          title="Delete milestone?"
          message={<>&ldquo;{pendingDelete.title}&rdquo; will be removed from the tracker. This can&apos;t be undone.</>}
          confirmLabel="Delete milestone"
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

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
