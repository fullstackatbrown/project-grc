'use client';

import { useState, type FormEvent } from 'react';
import {
  milestoneStatuses,
  sampleMilestones,
  summarizeMilestones,
  type Milestone,
  type MilestoneStatus,
} from '../lib/milestones';
import styles from './MilestonesPage.module.css';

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
    <div className={styles.page}>
      <h1 className={styles.heading}>Goals &amp; Milestones</h1>

      <div className={styles.summaryGrid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Completion Ring</h2>
          </div>
          <div className={styles.completion}>
            <div
              className={styles.ring}
              style={{
                background: `conic-gradient(#2ab4c0 0deg ${doneDeg}deg, #1a3a6b ${doneDeg}deg ${activeDeg}deg, #e2e6ef ${activeDeg}deg 360deg)`,
              }}
            >
              <div className={styles.ringCenter}>
                <strong>{summary.percent}%</strong>
                <span>Complete</span>
              </div>
            </div>

            <ul className={styles.legend}>
              {milestoneStatuses.map((s) => (
                <li key={s.value}>
                  <span className={`${styles.dot} ${styles[s.value]}`} />
                  <span>{s.label}</span>
                  <strong>{summary[s.value]}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Status Bars Card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Status Breakdown</h2>
          </div>
          <div className={styles.statusBars}>
            {milestoneStatuses.map((s) => {
              const pct = summary.total ? (summary[s.value] / summary.total) * 100 : 0;
              return (
                <div className={styles.statusRow} key={s.value}>
                  <div className={styles.barLabel}>
                    <span>{s.label}</span>
                    <span>
                      {summary[s.value]} of {summary.total}
                    </span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles[s.value]} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main List Card */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2>Milestone Tracker</h2>
          <button className={styles.primary} onClick={handleOpenNew}>
            + Add Milestone
          </button>
        </div>

        {milestones.length === 0 ? (
          <div className={styles.empty}>
            <h3>No milestones yet</h3>
            <p>Add your first milestone to start tracking progress.</p>
          </div>
        ) : (
          <ul className={styles.milestoneList}>
            {milestones.map((m) => (
              <li className={styles.milestone} key={m.id}>
                <span className={`${styles.dot} ${styles[m.status]}`} />
                <button className={styles.editButton} onClick={() => handleOpenEdit(m)}>
                  <span className={styles.title}>{m.title}</span>
                  <span className={styles.meta}>
                    {m.date} · {milestoneStatuses.find((s) => s.value === m.status)?.label}
                  </span>
                </button>

                <div className={styles.actions}>
                  {m.status !== 'done' && (
                    <button className={styles.markDone} onClick={() => handleMarkDone(m.id)}>
                      Mark Done
                    </button>
                  )}
                  <button className={styles.deleteButton} onClick={() => handleDelete(m.id)}>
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
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <h2>{editingId !== null ? 'Edit Milestone' : 'Add Milestone'}</h2>

              <label>Milestone Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Reach 50 members"
              />

              <div className={styles.formGrid}>
                <div>
                  <label>Target Date</label>
                  <input
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    placeholder="e.g. Mar 2027"
                  />
                </div>
                <div>
                  <label>Status</label>
                  <select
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

              <div className={styles.dialogActions}>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.primary}>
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