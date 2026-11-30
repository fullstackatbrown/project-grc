import {
  ENGAGEMENT_STATUS_KINDS,
  MEMBER_ROLES,
  ROLE_GROUP,
  ROLE_GROUPS,
  ZERO_CENTS,
  addCents,
  assertNever,
  dateParts,
  isoDateFromParts,
  percentOf,
  subtractCents,
  sumCents,
  type ActiveEngagement,
  type Cents,
  type Client,
  type ClubEvent,
  type Engagement,
  type EngagementStatusKind,
  type EventId,
  type EventStatus,
  type Expense,
  type ExpenseCategory,
  type ISODate,
  type Income,
  type IncomeSource,
  type Industry,
  type Member,
  type MemberId,
  type MemberRole,
  type Milestone,
  type Percent,
  type RoleGroup,
  type Transaction,
} from "@/types/dashboard";

export type DateRange = { readonly from: ISODate; readonly to: ISODate };

const inRange = (date: ISODate, range?: DateRange) => !range || (date >= range.from && date <= range.to);

export function eventStatus(event: ClubEvent, today: ISODate): EventStatus {
  if (event.cancelled) return "cancelled";
  return event.date < today ? "completed" : "upcoming";
}

export const attendanceCount = (event: ClubEvent): number => event.attendeeIds.length;

export function memberEventCounts(
  members: readonly Member[],
  events: readonly ClubEvent[],
): ReadonlyMap<MemberId, number> {
  const counts = new Map<MemberId, number>(members.map((m) => [m.id, 0]));
  for (const event of events) {
    if (event.cancelled) continue;
    for (const id of event.attendeeIds) {
      const current = counts.get(id);
      if (current !== undefined) counts.set(id, current + 1);
    }
  }
  return counts;
}

export type Count<K> = { readonly key: K; readonly count: number };

function countBy<K>(keys: readonly K[], items: readonly K[]): Count<K>[] {
  const counts = new Map<K, number>(keys.map((k) => [k, 0]));
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts]
    .filter(([, count]) => count > 0)
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
}

export const roleBreakdown = (members: readonly Member[]): Count<MemberRole>[] =>
  countBy(MEMBER_ROLES, members.map((m) => m.role));

export const roleGroupBreakdown = (members: readonly Member[]): Count<RoleGroup>[] =>
  countBy(ROLE_GROUPS, members.map((m) => ROLE_GROUP[m.role]));

export function industryMix(
  clients: readonly Client[],
  industries: readonly Industry[],
): { readonly industry: Industry; readonly count: number }[] {
  return industries
    .map((industry) => ({ industry, count: clients.filter((c) => c.industryId === industry.id).length }))
    .sort((a, b) => b.count - a.count || a.industry.name.localeCompare(b.industry.name));
}

export const isActiveEngagement = (engagement: Engagement): engagement is ActiveEngagement =>
  engagement.status.kind === "active";

export const activeEngagements = (engagements: readonly Engagement[]): ActiveEngagement[] =>
  engagements.filter(isActiveEngagement);

export function transactionDate(transaction: Transaction): ISODate {
  switch (transaction.kind) {
    case "income":
      return transaction.receivedOn;
    case "expense":
      return transaction.spentOn;
    default:
      return assertNever(transaction);
  }
}

export function ledger(incomes: readonly Income[], expenses: readonly Expense[]): Transaction[] {
  return [...incomes, ...expenses].sort((a, b) => transactionDate(b).localeCompare(transactionDate(a)));
}

export type BudgetSummary = { readonly income: Cents; readonly expenses: Cents; readonly net: Cents };

export function budgetSummary(
  incomes: readonly Income[],
  expenses: readonly Expense[],
  range?: DateRange,
): BudgetSummary {
  const income = sumCents(incomes.filter((i) => inRange(i.receivedOn, range)).map((i) => i.amount));
  const spent = sumCents(expenses.filter((e) => inRange(e.spentOn, range)).map((e) => e.amount));
  return { income, expenses: spent, net: subtractCents(income, spent) };
}

export type Amount<K> = { readonly key: K; readonly amount: Cents };

/**
 * Totals amounts per key: adds up every item's `amount` under its `key` and
 * returns one entry per key, largest total first. Only keys that appear in
 * `items` are returned, so a key with no items is left out (not listed as 0).
 */
function sumBy<K>(items: readonly { key: K; amount: Cents }[]): Amount<K>[] {
  const totals = new Map<K, Cents>();
  for (const { key, amount } of items) totals.set(key, addCents(totals.get(key) ?? ZERO_CENTS, amount));
  return [...totals].map(([key, amount]) => ({ key, amount })).sort((a, b) => b.amount - a.amount);
}

/** Spending per category, largest first; categories with nothing spent are left out. */
export const expensesByCategory = (expenses: readonly Expense[], range?: DateRange): Amount<ExpenseCategory>[] =>
  sumBy(expenses.filter((e) => inRange(e.spentOn, range)).map((e) => ({ key: e.category, amount: e.amount })));

/** Income per source, largest first; sources with nothing received are left out. */
export const incomeBySource = (incomes: readonly Income[], range?: DateRange): Amount<IncomeSource>[] =>
  sumBy(incomes.filter((i) => inRange(i.receivedOn, range)).map((i) => ({ key: i.source, amount: i.amount })));

export type EventAttendance = {
  readonly id: EventId;
  readonly name: string;
  readonly date: ISODate;
  readonly attendance: number;
};

/** Completed events, oldest first, with their attendance: the data for the attendance chart. */
export function attendanceByEvent(events: readonly ClubEvent[], today: ISODate): EventAttendance[] {
  return events
    .filter((event) => eventStatus(event, today) === "completed")
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => ({ id: event.id, name: event.name, date: event.date, attendance: attendanceCount(event) }));
}

export type PortfolioHealth = {
  /** Engagements per status; every status is present, 0 when none. */
  readonly byStatus: Readonly<Record<EngagementStatusKind, number>>;
  /** Mean progress of active engagements; null when none are active. */
  readonly averageProgress: Percent | null;
  /** Distinct clients with at least one active engagement. */
  readonly activeClients: number;
};

export function portfolioHealth(engagements: readonly Engagement[]): PortfolioHealth {
  const byStatus = Object.fromEntries(ENGAGEMENT_STATUS_KINDS.map((kind) => [kind, 0])) as Record<
    EngagementStatusKind,
    number
  >;
  for (const engagement of engagements) byStatus[engagement.status.kind]++;
  const active = activeEngagements(engagements);
  const averageProgress = active.length
    ? (Math.round(active.reduce((sum, e) => sum + e.status.progress, 0) / active.length) as Percent)
    : null;
  return { byStatus, averageProgress, activeClients: new Set(active.map((e) => e.clientId)).size };
}

export function academicYearOf(date: ISODate): number {
  const { year, month } = dateParts(date);
  return month >= 7 ? year : year - 1;
}

export function academicYearRange(startYear: number): DateRange {
  return { from: isoDateFromParts(startYear, 7, 1), to: isoDateFromParts(startYear + 1, 6, 30) };
}

export type MilestoneCompletion = {
  readonly total: number;
  readonly pending: number;
  readonly inProgress: number;
  readonly completed: number;
  readonly percentComplete: Percent;
};

export function milestoneCompletion(milestones: readonly Milestone[]): MilestoneCompletion {
  const tally = { pending: 0, inProgress: 0, completed: 0 };
  for (const { status } of milestones) {
    switch (status.kind) {
      case "pending":
        tally.pending++;
        break;
      case "in_progress":
        tally.inProgress++;
        break;
      case "completed":
        tally.completed++;
        break;
      default:
        assertNever(status);
    }
  }
  return { total: milestones.length, ...tally, percentComplete: percentOf(tally.completed, milestones.length) };
}


export function getTodayDate(): ISODate {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}` as ISODate;
}

export function getCompletedEvents(
  events: readonly ClubEvent[],
  today: ISODate,
): ClubEvent[] {
  return events.filter(
    (event) => eventStatus(event, today) === "completed",
  );
}

export function maxEventAttendance(
  events: readonly ClubEvent[],
): number {
  return Math.max(1, ...events.map(attendanceCount));
}
