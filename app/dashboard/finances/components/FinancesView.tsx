"use client";

import { useRef, useState } from "react";
import { ledger } from "@/app/lib/dashboard/derive";
import { EXPENSE_CATEGORY_LABELS, INCOME_SOURCE_LABELS, type Transaction } from "@/types/dashboard";
import Card from "../../components/Card";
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
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 font-serif text-[26px] leading-tight font-semibold tracking-[0.01em] text-grc-navy">
          Finances
        </h1>
        <label className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] tracking-[0.12em] text-grc-muted uppercase">Period</span>
          <select
            value={String(period)}
            onChange={(e) => changePeriod(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="cursor-pointer rounded-[5px] border border-grc-border bg-white px-3 py-2 text-[13px] text-grc-text outline-none transition-colors focus:border-grc-teal"
          >
            <option value="all">All time</option>
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {periodLabel(year)} academic year
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-grc-red/30 bg-grc-red/5 px-4 py-3 text-[13px] text-grc-red"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void reload()}
            className="cursor-pointer rounded border border-grc-red/35 bg-white px-3 py-1.5 text-[12px] font-semibold transition-colors hover:bg-grc-red hover:text-white"
          >
            Reload
          </button>
        </div>
      )}

      <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
        <SummaryTiles
          totals={data.totals}
          periodLabel={label}
          incomeCount={data.income.length}
          expenseCount={data.expenses.length}
        />

        <Card
          title="Transactions"
          className="mb-5"
          action={
            <button
              type="button"
              onClick={() => setModal({ mode: "add" })}
              className="cursor-pointer rounded bg-grc-teal px-5.5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors hover:bg-grc-teal-dark"
            >
              + Add Transaction
            </button>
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
            title="Spending by Category"
            badge={label}
            barClassName="bg-grc-navy"
            emptyText="No expenses in this period"
            rows={data.totals.expensesByCategory.map(({ key, amount }) => ({
              label: EXPENSE_CATEGORY_LABELS[key],
              amount,
            }))}
          />
          <BreakdownCard
            title="Income by Source"
            badge={label}
            barClassName="bg-grc-teal"
            emptyText="No income in this period"
            rows={data.totals.incomeBySource.map(({ key, amount }) => ({
              label: INCOME_SOURCE_LABELS[key],
              amount,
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
