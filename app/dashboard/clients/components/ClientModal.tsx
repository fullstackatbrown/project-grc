"use client";

import { useId, useState } from "react";
import Button from "../../components/Button";
import Field, { Input, Select } from "../../components/Field";
import Modal from "../../components/Modal";
import {
  CLIENT_STATUSES,
  type ClientDraft,
  type ClientStatus,
} from "../types";

type ClientModalProps = {
  mode: "add" | "edit";
  initial: ClientDraft;
  industries: string[];
  onSave: (draft: ClientDraft) => void;
  onCancel: () => void;
};

export default function ClientModal({ mode, initial, industries, onSave, onCancel }: ClientModalProps) {
  const [draft, setDraft] = useState<ClientDraft>({ ...initial, industry: initial.industry || industries[0] || "" });
  const [error, setError] = useState("");
  const id = useId();

  function update<K extends keyof ClientDraft>(key: K, value: ClientDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setError("Enter the organization's name.");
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
    <Modal title={mode === "edit" ? "Edit client" : "Add client"} onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <Field label="Organization name" htmlFor={`${id}-name`} error={error}>
          <Input
            id={`${id}-name`}
            value={draft.name}
            onChange={(e) => {
              update("name", e.target.value);
              if (error) setError("");
            }}
            placeholder="City Food Bank"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-name-error` : undefined}
            autoFocus
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Industry" htmlFor={`${id}-industry`}>
            <Select
              id={`${id}-industry`}
              value={draft.industry}
              onChange={(e) => update("industry", e.target.value)}
            >
              {industries.map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </Select>
          </Field>
          <Field label="Contact person" htmlFor={`${id}-contact`}>
            <Input
              id={`${id}-contact`}
              value={draft.contact}
              onChange={(e) => update("contact", e.target.value)}
              placeholder="Maria Gomez"
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Project description" htmlFor={`${id}-project`}>
            <Input
              id={`${id}-project`}
              value={draft.project}
              onChange={(e) => update("project", e.target.value)}
              placeholder="Program evaluation"
            />
          </Field>
          <Field label="Progress (%)" htmlFor={`${id}-progress`}>
            <Input
              id={`${id}-progress`}
              type="number"
              min={0}
              max={100}
              value={Number.isNaN(draft.progress) ? "" : draft.progress}
              onChange={(e) => update("progress", e.target.valueAsNumber)}
            />
          </Field>
        </div>

        <Field label="Status" htmlFor={`${id}-status`}>
          <Select
            id={`${id}-status`}
            value={draft.status}
            onChange={(e) => update("status", e.target.value as ClientStatus)}
          >
            {CLIENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </Select>
        </Field>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{mode === "edit" ? "Save changes" : "Add client"}</Button>
        </div>
      </form>
    </Modal>
  );
}
