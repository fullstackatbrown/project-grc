import type { Cents, ExpenseCategory, IncomeSource, Industry, MemberRole, RoleGroup } from "@/types/dashboard";
import {
  attendanceByEvent,
  budgetSummary,
  eventStatus,
  expensesByCategory,
  incomeBySource,
  industryMix,
  milestoneCompletion,
  portfolioHealth,
  roleBreakdown,
  roleGroupBreakdown,
  type Amount,
  type Count,
  type DateRange,
  type EventAttendance,
  type MilestoneCompletion,
  type PortfolioHealth,
} from "../derive";
import { clubToday } from "../clock";
import type { ServiceContext } from "./context";

export type DashboardSummary = {
  readonly members: {
    readonly total: number;
    readonly active: number;
    /** Active members only. */
    readonly byRole: Count<MemberRole>[];
    /** Active members only. */
    readonly byRoleGroup: Count<RoleGroup>[];
  };
  readonly events: {
    readonly total: number;
    readonly completed: number;
    readonly upcoming: number;
    readonly cancelled: number;
    /** Completed events, oldest first: the attendance chart. */
    readonly attendance: EventAttendance[];
  };
  readonly portfolio: PortfolioHealth;
  readonly industries: {
    readonly total: number;
    /** Industries with at least one client. */
    readonly represented: number;
    readonly mix: { readonly industry: Industry; readonly count: number }[];
  };
  readonly finances: {
    /** The range the totals below cover; null means all time. */
    readonly range: DateRange | null;
    readonly income: Cents;
    readonly expenses: Cents;
    readonly net: Cents;
    readonly expensesByCategory: Amount<ExpenseCategory>[];
    readonly incomeBySource: Amount<IncomeSource>[];
    /** All-time income minus expenses, whatever the range */
    readonly balance: Cents;
  };
  readonly milestones: MilestoneCompletion;
};

export function createSummaryService({ repo }: ServiceContext) {
  return {
    async get(range: DateRange | null = null): Promise<DashboardSummary> {
      const [members, events, engagements, clients, industries, incomes, expenses, milestones] = await Promise.all([
        repo.members.list(),
        repo.events.list(),
        repo.engagements.list(),
        repo.clients.list(),
        repo.industries.list(),
        repo.income.list(),
        repo.expenses.list(),
        repo.milestones.list(),
      ]);
      const day = clubToday();
      const activeMembers = members.filter((member) => member.status === "active");
      const statuses = events.map((event) => eventStatus(event, day));
      const count = (status: string) => statuses.filter((s) => s === status).length;
      const mix = industryMix(clients, industries);
      const totals = budgetSummary(incomes, expenses, range ?? undefined);

      return {
        members: {
          total: members.length,
          active: activeMembers.length,
          byRole: roleBreakdown(activeMembers),
          byRoleGroup: roleGroupBreakdown(activeMembers),
        },
        events: {
          total: events.length,
          completed: count("completed"),
          upcoming: count("upcoming"),
          cancelled: count("cancelled"),
          attendance: attendanceByEvent(events, day),
        },
        portfolio: portfolioHealth(engagements),
        industries: {
          total: industries.length,
          represented: mix.filter((entry) => entry.count > 0).length,
          mix,
        },
        finances: {
          range,
          ...totals,
          expensesByCategory: expensesByCategory(expenses, range ?? undefined),
          incomeBySource: incomeBySource(incomes, range ?? undefined),
          balance: budgetSummary(incomes, expenses).net,
        },
        milestones: milestoneCompletion(milestones),
      };
    },
  };
}
