import { dashboardApi } from "@/app/lib/api/client";
import type { ExpenseBody, IncomeBody } from "@/app/lib/api/contract";
import type { Transaction } from "@/types/dashboard";
import type { Period } from "./period";
import type { FinanceData, TransactionInput } from "./types";

export async function loadFinances(period: Period): Promise<FinanceData> {
  const query = period === "all" ? undefined : { academicYear: period };
  const [income, expenses, summary] = await Promise.all([
    dashboardApi.income.list(query),
    dashboardApi.expenses.list(query),
    dashboardApi.summary.get(query),
  ]);
  return { income, expenses, totals: summary.finances };
}

export async function saveTransaction(input: TransactionInput, existing: Transaction | null): Promise<void> {
  if (input.kind === "income") {
    const body: IncomeBody = {
      description: input.description,
      amount: input.amount,
      receivedOn: input.receivedOn,
      source: input.source,
    };
    await (existing ? dashboardApi.income.update(existing.id, body) : dashboardApi.income.create(body));
  } else {
    const body: ExpenseBody = {
      description: input.description,
      amount: input.amount,
      spentOn: input.spentOn,
      category: input.category,
      eventId: input.eventId,
    };
    await (existing ? dashboardApi.expenses.update(existing.id, body) : dashboardApi.expenses.create(body));
  }
}

export function deleteTransaction(transaction: Transaction): Promise<void> {
  return transaction.kind === "income"
    ? dashboardApi.income.remove(transaction.id)
    : dashboardApi.expenses.remove(transaction.id);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error && error.message ? error.message : "Something went wrong. Try again.";
}
