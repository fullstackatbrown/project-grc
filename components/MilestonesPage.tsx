'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { milestoneStatuses, sampleMilestones, summarizeMilestones, type Milestone, type MilestoneStatus } from '../lib/milestones';
import styles from './MilestonesPage.module.css';

interface Props {
  /** Initial data only. Local changes reset when the page reloads. */
  initialMilestones?: Milestone[];
}

export default function MilestonesPage({ initialMilestones = sampleMilestones }: Props) {
  const [milestones, setMilestones] = useState<Milestone[]>(() => initialMilestones.map(item => ({ ...item })));
  const [editing, setEditing] = useState<Milestone | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const prefix = useId();
  const summary = summarizeMilestones(milestones);
  const doneAngle = summary.total ? summary.done / summary.total * 360 : 0;
  const activeAngle = summary.total ? (summary.done + summary.active) / summary.total * 360 : 0;

  function openEditor(milestone: Milestone | null) {
    setEditing(milestone);
    // Uncontrolled fields are populated directly so reopening the same record resets edits.
    const fields = form.current?.elements;
    if (!fields) return;
    (fields.namedItem('title') as HTMLInputElement).value = milestone?.title ?? '';
    (fields.namedItem('date') as HTMLInputElement).value = milestone?.date ?? '';
    (fields.namedItem('status') as HTMLSelectElement).value = milestone?.status ?? 'pending';
    dialog.current?.showModal();
    (fields.namedItem('title') as HTMLInputElement).focus();
  }

  function saveMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = String(values.get('title') ?? '').trim();
    const date = String(values.get('date') ?? '').trim();
    const status = String(values.get('status')) as MilestoneStatus;
    if (!title || !date || !milestoneStatuses.some(item => item.value === status)) return;
    setMilestones(previous => {
      const record: Milestone = { id: editing?.id ?? previous.reduce((max, item) => Math.max(max, item.id), 0) + 1, title, date, status };
      return editing ? previous.map(item => item.id === editing.id ? record : item) : [...previous, record];
    });
    setAnnouncement(editing ? 'Milestone updated.' : 'Milestone added.');
    dialog.current?.close();
  }

  function markDone(id: number) {
    setMilestones(previous => previous.map(item => item.id === id ? { ...item, status: 'done' } : item));
    setAnnouncement('Milestone marked completed.');
  }

  function removeMilestone(id: number) {
    setMilestones(previous => previous.filter(item => item.id !== id));
    setAnnouncement('Milestone removed.');
  }

  return (
    <section className={styles.page} aria-labelledby={`${prefix}-heading`}>
      <h1 id={`${prefix}-heading`} className={styles.heading}>Goals &amp; Milestones</h1>
      <div className={styles.summaryGrid}>
        <section className={styles.card} aria-labelledby={`${prefix}-completion`}>
          <div className={styles.cardHeader}><h2 id={`${prefix}-completion`}>Completion Ring</h2></div>
          <div className={styles.completion}>
            <div className={styles.ring} role="img" aria-label={`${summary.percent}% complete: ${summary.done} completed, ${summary.active} in progress, ${summary.pending} pending.`}
              style={{ background: `conic-gradient(var(--ms-teal) 0deg ${doneAngle}deg, var(--ms-navy) ${doneAngle}deg ${activeAngle}deg, var(--ms-border) ${activeAngle}deg 360deg)` }}>
              <div className={styles.ringCenter}><strong>{summary.percent}%</strong><span>Complete</span></div>
            </div>
            <ul className={styles.legend} aria-label="Milestone counts">
              {milestoneStatuses.map(status => <li key={status.value}><span className={`${styles.dot} ${styles[status.value]}`} /><span>{status.label}</span><strong>{summary[status.value]}</strong></li>)}
            </ul>
          </div>
        </section>
        <section className={styles.card} aria-labelledby={`${prefix}-status`}>
          <div className={styles.cardHeader}><h2 id={`${prefix}-status`}>Status Breakdown</h2></div>
          <div className={styles.statusBars}>
            {milestoneStatuses.map(status => <div className={styles.statusRow} key={status.value}>
              <div className={styles.barLabel}><span>{status.label}</span><span>{summary[status.value]} of {summary.total}</span></div>
              <div className={styles.barTrack} role="progressbar" aria-label={status.label} aria-valuemin={0} aria-valuemax={summary.total || 1} aria-valuenow={summary[status.value]} aria-valuetext={`${summary[status.value]} of ${summary.total} milestones`}>
                <div className={styles[status.value]} style={{ width: `${summary.total ? summary[status.value] / summary.total * 100 : 0}%` }} />
              </div>
            </div>)}
          </div>
        </section>
      </div>
      <section className={styles.card} aria-labelledby={`${prefix}-tracker`}>
        <div className={styles.cardHeader}><h2 id={`${prefix}-tracker`}>Milestone Tracker</h2><button className={styles.primary} onClick={() => openEditor(null)}>+ Add Milestone</button></div>
        {milestones.length ? <ul className={styles.milestoneList}>
          {milestones.map(milestone => <li className={styles.milestone} key={milestone.id}>
            <span className={`${styles.dot} ${styles[milestone.status]}`} aria-hidden="true" />
            <button className={styles.editButton} onClick={() => openEditor(milestone)} aria-label={`Edit ${milestone.title}`}>
              <span className={styles.title}>{milestone.title}</span>
              <span className={styles.meta}>{milestone.date}<span aria-hidden="true"> · </span>{milestoneStatuses.find(status => status.value === milestone.status)?.label}</span>
            </button>
            <div className={styles.actions}>
              {milestone.status !== 'done' && <button className={styles.markDone} onClick={() => markDone(milestone.id)} aria-label={`Mark ${milestone.title} done`}>Mark Done</button>}
              <button className={styles.deleteButton} onClick={() => removeMilestone(milestone.id)} aria-label={`Delete ${milestone.title}`}>Delete</button>
            </div>
          </li>)}
        </ul> : <div className={styles.empty}><h3>No milestones yet</h3><p>Add your first milestone to start tracking progress.</p></div>}
      </section>
      <p role="status" className={styles.srOnly}>{announcement}</p>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${prefix}-dialog-title`}>
        <form ref={form} onSubmit={saveMilestone}>
          <h2 id={`${prefix}-dialog-title`}>{editing ? 'Edit Milestone' : 'Add Milestone'}</h2>
          <label htmlFor={`${prefix}-title`}>Milestone Title</label>
          <input id={`${prefix}-title`} name="title" required pattern=".*\S.*" maxLength={160} placeholder="Reach 50 members" />
          <div className={styles.formGrid}>
            <div><label htmlFor={`${prefix}-date`}>Target Date</label><input id={`${prefix}-date`} name="date" required pattern=".*\S.*" maxLength={60} placeholder="e.g. Mar 2027" /></div>
            <div><label htmlFor={`${prefix}-select`}>Status</label><select id={`${prefix}-select`} name="status" defaultValue="pending">{milestoneStatuses.map(status => <option key={status.value} value={status.value}>{status.label}</option>)}</select></div>
          </div>
          <div className={styles.dialogActions}><button type="button" className={styles.secondary} onClick={() => dialog.current?.close()}>Cancel</button><button type="submit" className={styles.primary}>Save {editing ? 'Changes' : 'Milestone'}</button></div>
        </form>
      </dialog>
    </section>
  );
}
