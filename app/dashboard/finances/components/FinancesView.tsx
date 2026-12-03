"use client";

import { useRef, useState } from "react";
import { ledger } from "@/app/lib/dashboard/derive";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  INCOME_SOURCES,
  INCOME_SOURCE_LABELS,
  type Transaction,
} from "@/types/dashboard";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { CHART_COLORS } from "../../components/chartColors";
import { Select } from "../../components/Field";
import PageHeader from "../../components/PageHeader";
import { deleteTransaction, errorMessage, loadFinances, saveTransaction } from "./api";
import BreakdownCard from "./BreakdownCard";
import { academicYearsOf, periodLabel, type Period } from "./period";
import SummaryTiles from "./SummaryTiles";
import TransactionModal from "./TransactionModal";
import TransactionTable from "./TransactionTable";
import { transactionKey, type EventOption, type FinanceData, type TransactionInput } from "./types";

type FinancesViewProps = {
  initial: FinanceData;
  events: readonly EventOption[];
  academicYears: readonly number[];
};

type ModalState = { mode: "add" } | { mode: "edit"; transaction: Transaction } | null;

export default function FinancesView({ initial, events, academicYears }: FinancesViewProps) {
  const [period, setPeriod] = useState<Period>("all");
  const [shown, setShown] = useState<{ period: Period; data: FinanceData }>({ period: "all", data: initial });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const selectedPeriod = useRef<Period>("all");
  const latestLoad = useRef(0);

  const { data } = shown;
  const label = periodLabel(shown.period);
  const transactions = ledger(data.income, data.expenses);
  const eventNames = new Map(events.map((event) => [event.id, event.name]));
  const yearOptions = academicYearsOf(transactions, academicYears);

  async function reload() {
    const target = selectedPeriod.current;
    const loadId = ++latestLoad.current;
    setLoading(true);
    try {
      const next = await loadFinances(target);
      if (loadId !== latestLoad.current) return;
      setShown({ period: target, data: next });
      setError(null);
    } catch (e) {
      if (loadId === latestLoad.current) setError(`Couldn't load finances: ${errorMessage(e)}`);
    } finally {
      if (loadId === latestLoad.current) setLoading(false);
    }
  }

  function changePeriod(next: Period) {
    selectedPeriod.current = next;
    setPeriod(next);
    void reload();
  }

  async function handleSave(input: TransactionInput) {
    await saveTransaction(input, modal?.mode === "edit" ? modal.transaction : null);
    setModal(null);
    await reload();
  }

  async function handleDelete(transaction: Transaction) {
    if (!window.confirm(`Delete "${transaction.description}"? This can't be undone.`)) return;
    setDeletingKey(transactionKey(transaction));
    try {
      await deleteTransaction(transaction);
      await reload();
    } catch (e) {
      setError(`Couldn't delete "${transaction.description}": ${errorMessage(e)}`);
    } finally {
      setDeletingKey(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Finances"
        action={
          <label className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-grc-muted">Period</span>
            <Select
              value={String(period)}
              onChange={(e) => changePeriod(e.target.value === "all" ? "all" : Number(e.target.value))}
              inline
            >
            <option value="all">All time</option>
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {periodLabel(year)} academic year
              </option>
            ))}
            </Select>
          </label>
        }
      />

      {error && (
        <Alert
          action={
            <Button variant="danger" size="sm" onClick={() => void reload()}>
              Reload
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
        <SummaryTiles totals={data.totals} period={shown.period} />

        <Card
          title="Transactions"
          className="mb-5"
          action={
            <Button onClick={() => setModal({ mode: "add" })}>Add transaction</Button>
          }
        >
          <TransactionTable
            transactions={transactions}
            eventNames={eventNames}
            deletingKey={deletingKey}
            emptyText={
              shown.period === "all"
                ? "No transactions yet. Add one to get started."
                : `No transactions in the ${label} academic year.`
            }
            onEdit={(transaction) => setModal({ mode: "edit", transaction })}
            onDelete={(transaction) => void handleDelete(transaction)}
          />
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <BreakdownCard
            title="Spending by category"
            badge={label}
            emptyText="No expenses in this period."
            slices={data.totals.expensesByCategory.map(({ key, amount }) => ({
              key,
              label: EXPENSE_CATEGORY_LABELS[key],
              value: amount,
              color: CHART_COLORS[EXPENSE_CATEGORIES.indexOf(key)],
            }))}
          />
          <BreakdownCard
            title="Income by source"
            badge={label}
            emptyText="No income in this period."
            slices={data.totals.incomeBySource.map(({ key, amount }) => ({
              key,
              label: INCOME_SOURCE_LABELS[key],
              value: amount,
              color: CHART_COLORS[INCOME_SOURCES.indexOf(key)],
            }))}
          />
        </div>
      </div>

      {modal && (
        <TransactionModal
          key={modal.mode === "edit" ? transactionKey(modal.transaction) : "new"}
          initial={modal.mode === "edit" ? modal.transaction : null}
          events={events}
          onSave={handleSave}
          onCancel={() => setModal(null)}
        />
      )}
    </>
  );
}
