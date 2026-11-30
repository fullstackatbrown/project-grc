import type { DashboardSummary } from "@/app/lib/api/contract";
import type { EventId, Expense, Income, Transaction } from "@/types/dashboard";

export type EventOption = { id: EventId; name: string };

export type TransactionInput = Omit<Income, "id"> | Omit<Expense, "id">;

export type FinanceTotals = DashboardSummary["finances"];

export type FinanceData = {
  income: Income[];
  expenses: Expense[];
  totals: FinanceTotals;
};

export const transactionKey = (transaction: Transaction) => `${transaction.kind}-${transaction.id}`;
