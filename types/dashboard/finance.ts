import type { Cents, EventId, ExpenseId, ISODate, IncomeId } from "./primitives";

export const INCOME_SOURCES = [
  "university_allocation",
  "fundraiser",
  "grant",
  "sponsorship",
  "dues",
  "other",
] as const;
export type IncomeSource = (typeof INCOME_SOURCES)[number];

export const EXPENSE_CATEGORIES = [
  "events",
  "catering",
  "marketing",
  "software",
  "travel",
  "supplies",
  "other",
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type Income = {
  readonly kind: "income";
  readonly id: IncomeId;
  readonly description: string;
  readonly amount: Cents;
  readonly receivedOn: ISODate;
  readonly source: IncomeSource;
};

export type Expense = {
  readonly kind: "expense";
  readonly id: ExpenseId;
  readonly description: string;
  readonly amount: Cents;
  readonly spentOn: ISODate;
  readonly category: ExpenseCategory;
  readonly eventId: EventId | null;
};

export type Transaction = Income | Expense;
