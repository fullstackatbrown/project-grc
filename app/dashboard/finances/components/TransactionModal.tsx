"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DashboardApiError } from "@/app/lib/api/client";
import { transactionDate } from "@/app/lib/dashboard/derive";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  INCOME_SOURCES,
  INCOME_SOURCE_LABELS,
  parseISODate,
  parseNonEmptyString,
  parsePositiveDollars,
  todayISODate,
  type EventId,
  type ExpenseCategory,
  type IncomeSource,
  type Transaction,
} from "@/types/dashboard";
import { errorMessage } from "./api";
import type { EventOption, TransactionInput } from "./types";

type TransactionModalProps = {
  initial: Transaction | null;
  events: readonly EventOption[];
  onSave: (input: TransactionInput) => Promise<void>;
  onCancel: () => void;
};

type FormState = {
  kind: Transaction["kind"];
  description: string;
  amount: string;
  date: string;
  source: IncomeSource;
  category: ExpenseCategory;
  eventId: string;
};

type FieldErrors = Partial<Record<"description" | "amount" | "date", string>>;

const API_FIELDS: Record<string, keyof FieldErrors> = {
  description: "description",
  amount: "amount",
  receivedOn: "date",
  spentOn: "date",
};

const LABEL = "mb-1.5 block font-mono text-[10px] tracking-[0.12em] text-grc-muted uppercase";
const FIELD =
  "w-full rounded-[5px] border border-grc-border bg-grc-surface px-3 py-2.5 text-[14px] text-grc-text outline-none transition-colors placeholder:text-grc-muted/70 focus:border-grc-teal";

function toFormState(transaction: Transaction | null): FormState {
  const blank: FormState = {
    kind: "expense",
    description: "",
    amount: "",
    date: todayISODate(),
    source: INCOME_SOURCES[0],
    category: EXPENSE_CATEGORIES[0],
    eventId: "",
  };
  if (!transaction) return blank;

  const shared = {
    ...blank,
    kind: transaction.kind,
    description: transaction.description,
    amount: String(transaction.amount / 100),
    date: transactionDate(transaction),
  };
  return transaction.kind === "income"
    ? { ...shared, source: transaction.source }
    : { ...shared, category: transaction.category, eventId: transaction.eventId ?? "" };
}

export default function TransactionModal({ initial, events, onSave, onCancel }: TransactionModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const id = useId();
  const isEdit = initial !== null;

  function close() {
    if (!saving) onCancel();
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function showApiError(error: unknown) {
    if (!(error instanceof DashboardApiError && error.fields)) {
      setFormError(errorMessage(error));
      return;
    }
    const byInput: FieldErrors = {};
    const other: string[] = [];
    for (const [field, message] of Object.entries(error.fields)) {
      const input = API_FIELDS[field];
      if (input) byInput[input] = message;
      else other.push(`${field}: ${message}`);
    }
    setErrors(byInput);
    setFormError(other.length > 0 ? other.join(". ") : Object.keys(byInput).length > 0 ? "" : error.message);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setFormError("");
    const description = parseNonEmptyString(form.description, "description");
    const amount = parsePositiveDollars(form.amount);
    const date = parseISODate(form.date);

    if (!description.ok || !amount.ok || !date.ok) {
      setErrors({
        description: description.ok ? undefined : "Description is required.",
        amount: amount.ok ? undefined : "Enter an amount greater than $0.",
        date: date.ok ? undefined : "Pick a valid date.",
      });
      return;
    }

    const input: TransactionInput =
      form.kind === "income"
        ? {
            kind: "income",
            description: description.value,
            amount: amount.value,
            receivedOn: date.value,
            source: form.source,
          }
        : {
            kind: "expense",
            description: description.value,
            amount: amount.value,
            spentOn: date.value,
            category: form.category,
            eventId: form.eventId ? (form.eventId as EventId) : null,
          };

    setSaving(true);
    try {
      await onSave(input);
    } catch (error) {
      showApiError(error);
      setSaving(false);
    }
  }

  const errorProps = (field: keyof FieldErrors) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id}-${field}-error` }
      : {};

  const errorText = (field: keyof FieldErrors) =>
    errors[field] && (
      <div id={`${id}-${field}-error`} className="mt-1.5 text-xs text-grc-red first-letter:uppercase">
        {errors[field]}
      </div>
    );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
      className="m-auto w-[480px] max-w-[95vw] rounded-[10px] border border-grc-border bg-white p-0 text-grc-text shadow-lg backdrop:bg-[#0f1623]/50 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8">
        <h2
          id={`${id}-title`}
          className="m-0 mb-5.5 flex items-center gap-2.5 font-serif text-[24px] leading-tight font-semibold tracking-[0.01em] text-grc-navy"
        >
          {isEdit ? "Edit Transaction" : "Add Transaction"}
          {isEdit && (
            <span className="rounded-full bg-grc-teal px-2 py-0.5 font-sans text-[9px] font-semibold tracking-[0.06em] text-white uppercase">
              Editing
            </span>
          )}
        </h2>

        <fieldset className="mb-3.5" disabled={isEdit}>
          <legend className={LABEL}>Type{isEdit && " (can't change when editing)"}</legend>
          <div className="grid grid-cols-2 gap-1 rounded-[5px] border border-grc-border bg-grc-surface p-1">
            {(["expense", "income"] as const).map((kind) => (
              <label
                key={kind}
                className="cursor-pointer rounded-[3px] px-3 py-2 text-center text-[13px] text-grc-muted transition-colors has-checked:bg-grc-navy has-checked:font-medium has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-grc-teal has-disabled:cursor-not-allowed"
              >
                <input
                  type="radio"
                  name={`${id}-kind`}
                  value={kind}
                  checked={form.kind === kind}
                  onChange={() => update("kind", kind)}
                  className="sr-only"
                />
                {kind === "income" ? "Income" : "Expense"}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mb-3.5">
          <label htmlFor={`${id}-description`} className={LABEL}>
            Description
          </label>
          <input
            id={`${id}-description`}
            className={FIELD}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder={form.kind === "income" ? "Fundraiser Proceeds" : "Kickoff Catering"}
            autoFocus
            {...errorProps("description")}
          />
          {errorText("description")}
        </div>

        <div className="mb-3.5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-amount`} className={LABEL}>
              Amount ($)
            </label>
            <input
              id={`${id}-amount`}
              type="number"
              inputMode="decimal"
              min={0.01}
              step={0.01}
              className={FIELD}
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="250.00"
              {...errorProps("amount")}
            />
            {errorText("amount")}
          </div>
          <div>
            <label htmlFor={`${id}-date`} className={LABEL}>
              {form.kind === "income" ? "Received on" : "Spent on"}
            </label>
            <input
              id={`${id}-date`}
              type="date"
              className={FIELD}
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              {...errorProps("date")}
            />
            {errorText("date")}
          </div>
        </div>

        {form.kind === "income" ? (
          <div className="mb-3.5">
            <label htmlFor={`${id}-source`} className={LABEL}>
              Source
            </label>
            <select
              id={`${id}-source`}
              className={FIELD}
              value={form.source}
              onChange={(e) => update("source", e.target.value as IncomeSource)}
            >
              {INCOME_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {INCOME_SOURCE_LABELS[source]}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="mb-3.5 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-category`} className={LABEL}>
                Category
              </label>
              <select
                id={`${id}-category`}
                className={FIELD}
                value={form.category}
                onChange={(e) => update("category", e.target.value as ExpenseCategory)}
              >
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {EXPENSE_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-event`} className={LABEL}>
                Event (optional)
              </label>
              <select
                id={`${id}-event`}
                className={FIELD}
                value={form.eventId}
                onChange={(e) => update("eventId", e.target.value)}
              >
                <option value="">None</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-[5px] border border-grc-red/30 bg-grc-red/5 px-3 py-2.5 text-xs text-grc-red first-letter:uppercase"
          >
            {formError}
          </div>
        )}

        <div className="mt-5.5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={close}
            disabled={saving}
            className="cursor-pointer rounded border border-grc-border bg-grc-surface px-5 py-2.5 text-[13px] text-grc-muted transition-colors enabled:hover:bg-grc-border disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded bg-grc-navy px-5 py-2.5 text-[13px] font-medium text-white transition-colors enabled:hover:bg-[#15305a] disabled:cursor-wait disabled:opacity-70"
          >
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
