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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Milestone | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<MilestoneStatus>('pending');

  const summary = summarizeMilestones(milestones);
  const doneAngle = summary.total > 0 ? (summary.done / summary.total) * 360 : 0;
  const activeAngle =
    summary.total > 0 ? ((summary.done + summary.active) / summary.total) * 360 : 0;

  function openAddModal() {
    setEditing(null);
    setTitle('');
    setDate('');
    setStatus('pending');
    setIsModalOpen(true);
  }

  function openEditModal(milestone: Milestone) {
    setEditing(milestone);
    setTitle(milestone.title);
    setDate(milestone.date);
    setStatus(milestone.status);
    setIsModalOpen(true);
  }

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim() || !date.trim()) return;

    if (editing) {
      const updated = milestones.map((m) =>
        m.id === editing.id
          ? { ...m, title: title.trim(), date: date.trim(), status }
          : m
      );
      setMilestones(updated);
    } else {
      const newMilestone: Milestone = {
        id: Date.now(),
        title: title.trim(),
        date: date.trim(),
        status,
      };
      setMilestones([...milestones, newMilestone]);
    }

    setIsModalOpen(false);
  }

  function markDone(id: number) {
    const updated = milestones.map((m) =>
      m.id === id ? { ...m, status: 'done' as MilestoneStatus } : m
    );
    setMilestones(updated);
  }

  function removeMilestone(id: number) {
    const filtered = milestones.filter((m) => m.id !== id);
    setMilestones(filtered);
  }

  return (
    <section className={styles.page}>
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
                background: `conic-gradient(#2ab4c0 0deg ${doneAngle}deg, #1a3a6b ${doneAngle}deg ${activeAngle}deg, #e2e6ef ${activeAngle}deg 360deg)`,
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

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2>Status Breakdown</h2>
          </div>
          <div className={styles.statusBars}>
            {milestoneStatuses.map((s) => {
              const widthPercent =
                summary.total > 0 ? (summary[s.value] / summary.total) * 100 : 0;

              return (
                <div className={styles.statusRow} key={s.value}>
                  <div className={styles.barLabel}>
                    <span>{s.label}</span>
                    <span>
                      {summary[s.value]} of {summary.total}
                    </span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles[s.value]}
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2>Milestone Tracker</h2>
          <button type="button" className={styles.primary} onClick={openAddModal}>
            + Add Milestone
          </button>
        </div>

        {milestones.length > 0 ? (
          <ul className={styles.milestoneList}>
            {milestones.map((m) => {
              const statusObj = milestoneStatuses.find((s) => s.value === m.status);

              return (
                <li className={styles.milestone} key={m.id}>
                  <span className={`${styles.dot} ${styles[m.status]}`} />
                  <button
                    type="button"
                    className={styles.editButton}
                    onClick={() => openEditModal(m)}
                  >
                    <span className={styles.title}>{m.title}</span>
                    <span className={styles.meta}>
                      {m.date} · {statusObj?.label}
                    </span>
                  </button>

                  <div className={styles.actions}>
                    {m.status !== 'done' && (
                      <button
                        type="button"
                        className={styles.markDone}
                        onClick={() => markDone(m.id)}
                      >
                        Mark Done
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => removeMilestone(m.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h3>No milestones yet</h3>
            <p>Add your first milestone to start tracking progress.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSave}>
              <h2>{editing ? 'Edit Milestone' : 'Add Milestone'}</h2>

              <label htmlFor="milestone-title">Milestone Title</label>
              <input
                id="milestone-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={160}
                placeholder="Reach 50 members"
                autoFocus
              />

              <div className={styles.formGrid}>
                <div>
                  <label htmlFor="milestone-date">Target Date</label>
                  <input
                    id="milestone-date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    maxLength={60}
                    placeholder="e.g. Mar 2027"
                  />
                </div>

                <div>
                  <label htmlFor="milestone-status">Status</label>
                  <select
                    id="milestone-status"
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
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.primary}>
                  Save {editing ? 'Changes' : 'Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}