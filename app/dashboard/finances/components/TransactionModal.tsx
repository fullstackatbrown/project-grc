"use client";

import { useId, useState } from "react";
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
import Button from "../../components/Button";
import Field, { Input, LABEL, Select } from "../../components/Field";
import Modal from "../../components/Modal";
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
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const id = useId();
  const isEdit = initial !== null;

  function close() {
    if (!saving) onCancel();
  }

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

  return (
    <Modal title={isEdit ? "Edit transaction" : "Add transaction"} onClose={close}>
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <fieldset disabled={isEdit}>
          <legend className={LABEL}>Type{isEdit && " (can't change when editing)"}</legend>
          <div className="grid grid-cols-2 gap-1 rounded-md border border-grc-border bg-grc-surface p-1">
            {(["expense", "income"] as const).map((kind) => (
              <label
                key={kind}
                className="cursor-pointer rounded px-3 py-2 text-center text-[13px] text-grc-muted transition-colors has-checked:bg-grc-navy has-checked:font-bold has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-grc-teal-dark has-disabled:cursor-not-allowed"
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

        <Field label="Description" htmlFor={`${id}-description`} error={errors.description}>
          <Input
            id={`${id}-description`}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder={form.kind === "income" ? "Fundraiser proceeds" : "Kickoff catering"}
            autoFocus
            {...errorProps("description")}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Amount ($)" htmlFor={`${id}-amount`} error={errors.amount}>
            <Input
              id={`${id}-amount`}
              type="number"
              inputMode="decimal"
              min={0.01}
              step={0.01}
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="250.00"
              {...errorProps("amount")}
            />
          </Field>
          <Field
            label={form.kind === "income" ? "Received on" : "Spent on"}
            htmlFor={`${id}-date`}
            error={errors.date}
          >
            <Input
              id={`${id}-date`}
              type="date"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              {...errorProps("date")}
            />
          </Field>
        </div>

        {form.kind === "income" ? (
          <Field label="Source" htmlFor={`${id}-source`}>
            <Select
              id={`${id}-source`}
              value={form.source}
              onChange={(e) => update("source", e.target.value as IncomeSource)}
            >
              {INCOME_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {INCOME_SOURCE_LABELS[source]}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Category" htmlFor={`${id}-category`}>
              <Select
                id={`${id}-category`}
                value={form.category}
                onChange={(e) => update("category", e.target.value as ExpenseCategory)}
              >
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {EXPENSE_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Event (optional)" htmlFor={`${id}-event`}>
              <Select
                id={`${id}-event`}
                value={form.eventId}
                onChange={(e) => update("eventId", e.target.value)}
              >
                <option value="">None</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="rounded-md border border-grc-red-border bg-grc-red-tint px-3 py-2.5 text-xs text-grc-red first-letter:uppercase"
          >
            {formError}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add transaction"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
