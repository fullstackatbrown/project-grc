import type { Expense, Income } from "@/types/dashboard";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import { EXPENSE_FIELDS, FINANCE_READ_ONLY, INCOME_FIELDS, parseExpense, parseIncome } from "../inputs/finance";
import type { ExpenseFilter, IncomeFilter } from "../repository";
import type { ServiceContext } from "./context";
import { assertRefsExist, findOrThrow, orNotFound, ref } from "./refs";

export function createIncomeService({ repo }: ServiceContext) {
  return {
    /** Newest first. */
    async list(filter: IncomeFilter = {}): Promise<Income[]> {
      return (await repo.income.list(filter)).sort(
        (a, b) => b.receivedOn.localeCompare(a.receivedOn) || a.description.localeCompare(b.description),
      );
    },

    async get(id: string): Promise<Income> {
      return findOrThrow(repo.income, id, "Income");
    },

    /** `amount` is integer cents: 125000 for $1,250.00. */
    async create(body: unknown): Promise<Income> {
      const draft = expectValid(parseIncome(expectKnownKeys(body, INCOME_FIELDS, FINANCE_READ_ONLY)));
      return repo.income.create(draft);
    },

    async update(id: string, body: unknown): Promise<Income> {
      const current = await findOrThrow(repo.income, id, "Income");
      const patch = expectKnownKeys(body, INCOME_FIELDS, FINANCE_READ_ONLY);
      const draft = expectValid(parseIncome(mergePatch(current, patch)));
      return orNotFound(await repo.income.update(current.id, draft), "Income", id);
    },

    async remove(id: string): Promise<void> {
      const income = await findOrThrow(repo.income, id, "Income");
      await repo.income.delete(income.id);
    },
  };
}

export function createExpenseService({ repo }: ServiceContext) {
  return {
    /** Newest first. */
    async list(filter: ExpenseFilter = {}): Promise<Expense[]> {
      return (await repo.expenses.list(filter)).sort(
        (a, b) => b.spentOn.localeCompare(a.spentOn) || a.description.localeCompare(b.description),
      );
    },

    async get(id: string): Promise<Expense> {
      return findOrThrow(repo.expenses, id, "Expense");
    },

    /** `amount` is integer cents. `eventId` optionally links the expense to an event. */
    async create(body: unknown): Promise<Expense> {
      const draft = expectValid(parseExpense(expectKnownKeys(body, EXPENSE_FIELDS, FINANCE_READ_ONLY)));
      await assertRefsExist(ref("eventId", repo.events, draft.eventId));
      return repo.expenses.create(draft);
    },

    async update(id: string, body: unknown): Promise<Expense> {
      const current = await findOrThrow(repo.expenses, id, "Expense");
      const patch = expectKnownKeys(body, EXPENSE_FIELDS, FINANCE_READ_ONLY);
      const draft = expectValid(parseExpense(mergePatch(current, patch)));
      await assertRefsExist(ref("eventId", repo.events, draft.eventId));
      return orNotFound(await repo.expenses.update(current.id, draft), "Expense", id);
    },

    async remove(id: string): Promise<void> {
      const expense = await findOrThrow(repo.expenses, id, "Expense");
      await repo.expenses.delete(expense.id);
    },
  };
}
