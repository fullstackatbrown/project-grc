"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  CLIENT_STATUSES,
  INDUSTRIES,
  type ClientDraft,
  type ClientStatus,
  type Industry,
} from "../data";

type ClientModalProps = {
  mode: "add" | "edit";
  initial: ClientDraft;
  onSave: (draft: ClientDraft) => void;
  onCancel: () => void;
};

const LABEL = "mb-1.5 block font-mono text-[10px] tracking-[0.12em] text-grc-muted uppercase";
const FIELD =
  "w-full rounded-[5px] border border-grc-border bg-grc-surface px-3 py-2.5 text-[14px] text-grc-text outline-none transition-colors placeholder:text-grc-muted/70 focus:border-grc-teal";

export default function ClientModal({ mode, initial, onSave, onCancel }: ClientModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<ClientDraft>(initial);
  const [error, setError] = useState("");
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function update<K extends keyof ClientDraft>(key: K, value: ClientDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setError("Organization name is required.");
      return;
    }
    const progress = Math.min(100, Math.max(0, Math.round(draft.progress || 0)));
    onSave({
      ...draft,
      name,
      contact: draft.contact.trim(),
      project: draft.project.trim(),
      progress,
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onCancel();
      }}
      className="m-auto w-[480px] max-w-[95vw] rounded-[10px] border border-grc-border bg-white p-0 text-grc-text shadow-lg backdrop:bg-[#0f1623]/50 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8">
        <h2
          id={`${id}-title`}
          className="m-0 mb-5.5 flex items-center gap-2.5 font-serif text-[24px] leading-tight font-semibold tracking-[0.01em] text-grc-navy"
        >
          {mode === "edit" ? "Edit Client" : "Add Client"}
          {mode === "edit" && (
            <span className="rounded-full bg-grc-teal px-2 py-0.5 font-sans text-[9px] font-semibold tracking-[0.06em] text-white uppercase">
              Editing
            </span>
          )}
        </h2>

        <div className="mb-3.5">
          <label htmlFor={`${id}-name`} className={LABEL}>
            Organization name
          </label>
          <input
            id={`${id}-name`}
            className={FIELD}
            value={draft.name}
            onChange={(e) => {
              update("name", e.target.value);
              if (error) setError("");
            }}
            placeholder="City Food Bank"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            autoFocus
          />
          {error && (
            <div id={`${id}-error`} className="mt-1.5 text-xs text-grc-red">
              {error}
            </div>
          )}
        </div>

        <div className="mb-3.5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-industry`} className={LABEL}>
              Industry
            </label>
            <select
              id={`${id}-industry`}
              className={FIELD}
              value={draft.industry}
              onChange={(e) => update("industry", e.target.value as Industry)}
            >
              {INDUSTRIES.map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-contact`} className={LABEL}>
              Contact person
            </label>
            <input
              id={`${id}-contact`}
              className={FIELD}
              value={draft.contact}
              onChange={(e) => update("contact", e.target.value)}
              placeholder="Maria Gomez"
            />
          </div>
        </div>

        <div className="mb-3.5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-project`} className={LABEL}>
              Project description
            </label>
            <input
              id={`${id}-project`}
              className={FIELD}
              value={draft.project}
              onChange={(e) => update("project", e.target.value)}
              placeholder="Program Evaluation"
            />
          </div>
          <div>
            <label htmlFor={`${id}-progress`} className={LABEL}>
              Progress %
            </label>
            <input
              id={`${id}-progress`}
              type="number"
              min={0}
              max={100}
              className={FIELD}
              value={Number.isNaN(draft.progress) ? "" : draft.progress}
              onChange={(e) => update("progress", e.target.valueAsNumber)}
            />
          </div>
        </div>

        <div className="mb-3.5">
          <label htmlFor={`${id}-status`} className={LABEL}>
            Status
          </label>
          <select
            id={`${id}-status`}
            className={FIELD}
            value={draft.status}
            onChange={(e) => update("status", e.target.value as ClientStatus)}
          >
            {CLIENT_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="mt-5.5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded border border-grc-border bg-grc-surface px-5 py-2.5 text-[13px] text-grc-muted transition-colors hover:bg-grc-border"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded bg-grc-navy px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#15305a]"
          >
            {mode === "edit" ? "Save Changes" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
