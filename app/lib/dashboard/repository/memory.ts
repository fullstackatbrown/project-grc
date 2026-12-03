/**
 * In-memory implementation of the repository, seeded from ../fixtures.ts.
 *
 * DEVELOPMENT ONLY. Data resets when the dev server restarts, and in production
 * every serverless instance would hold its own copy. 
 *
 * The data lives on `globalThis` so that it survives Next dev hot reloads and is
 * shared by every route handler and server component in the process. The key is
 * versioned: if the stored shape ever changes, bump it so old data is dropped.
 */
import type {
  Client,
  ClubEvent,
  Engagement,
  Expense,
  ISODate,
  Income,
  Industry,
  IndustryId,
  ClientId,
  EngagementId,
  EventId,
  ExpenseId,
  IncomeId,
  Member,
  MemberId,
  Milestone,
  MilestoneId,
} from "@/types/dashboard";
import { fixtureSnapshot } from "./seed";
import type {
  ClientFilter,
  Collection,
  DashboardRepository,
  Draft,
  EngagementFilter,
  EventCollection,
  EventFilter,
  ExpenseFilter,
  IncomeFilter,
  IndustryFilter,
  MemberFilter,
  MilestoneFilter,
} from "./types";

type Identified = { readonly id: string };

type MemoryData = {
  members: Map<MemberId, Member>;
  industries: Map<IndustryId, Industry>;
  clients: Map<ClientId, Client>;
  engagements: Map<EngagementId, Engagement>;
  events: Map<EventId, ClubEvent>;
  income: Map<IncomeId, Income>;
  expenses: Map<ExpenseId, Expense>;
  milestones: Map<MilestoneId, Milestone>;
};

const STORE_KEY = "__grcDashboardStore_v1";
type GlobalWithStore = typeof globalThis & { [STORE_KEY]?: MemoryData };

function byId<T extends Identified>(records: readonly T[]): Map<T["id"], T> {
  return new Map(records.map((record) => [record.id, record]));
}

function seedData(): MemoryData {
  if (process.env.NODE_ENV === "production") {
    console.warn("[dashboard] using the in-memory store in production: data is NOT persisted");
  }
  const seed = fixtureSnapshot();
  return {
    members: byId(seed.members),
    industries: byId(seed.industries),
    clients: byId(seed.clients),
    engagements: byId(seed.engagements),
    events: byId(seed.events),
    income: byId(seed.income),
    expenses: byId(seed.expenses),
    milestones: byId(seed.milestones),
  };
}

function data(): MemoryData {
  return ((globalThis as GlobalWithStore)[STORE_KEY] ??= seedData());
}

/** Builds the stored record from a draft; a stray `id` in the draft can't override the real one. */
function withId<T extends Identified>(id: T["id"], draft: Draft<T>): T {
  const copy = structuredClone(draft) as unknown as Record<string, unknown>;
  delete copy.id;
  return { id, ...copy } as unknown as T;
}

function memoryCollection<T extends Identified, Filter>(
  table: () => Map<T["id"], T>,
  matches: (record: T, filter: Filter) => boolean,
): Collection<T, Filter> {
  return {
    async list(filter) {
      const records = [...table().values()];
      return structuredClone(filter ? records.filter((record) => matches(record, filter)) : records);
    },
    async get(id) {
      const record = table().get(id);
      return record ? structuredClone(record) : null;
    },
    async create(draft) {
      const record = withId<T>(crypto.randomUUID() as string as T["id"], draft);
      table().set(record.id, record);
      return structuredClone(record);
    },
    async update(id, draft) {
      if (!table().has(id)) return null;
      const record = withId<T>(id, draft);
      table().set(id, record);
      return structuredClone(record);
    },
    async delete(id) {
      return table().delete(id);
    },
  };
}

// ---- filters ----------------------------------------------------------------

/** True when the filter value is absent or equals the record's value. */
const is = <V>(wanted: V | undefined, actual: V): boolean => wanted === undefined || wanted === actual;

const inRange = (date: ISODate, from: ISODate | undefined, to: ISODate | undefined): boolean =>
  (from === undefined || date >= from) && (to === undefined || date <= to);

function matchMember(m: Member, f: MemberFilter): boolean {
  const search = f.search?.trim().toLowerCase();
  return (
    is(f.status, m.status) &&
    is(f.role, m.role) &&
    is(f.classYear, m.classYear) &&
    is(f.email, m.email) &&
    (!search || m.name.toLowerCase().includes(search) || m.email.toLowerCase().includes(search))
  );
}

const matchIndustry = (i: Industry, f: IndustryFilter) => is(f.slug, i.slug);

const matchClient = (c: Client, f: ClientFilter) => is(f.industryId, c.industryId);

const matchEngagement = (e: Engagement, f: EngagementFilter) =>
  is(f.clientId, e.clientId) &&
  is(f.statusKind, e.status.kind) &&
  (f.leadId === undefined || e.leadIds.includes(f.leadId));

const matchEvent = (e: ClubEvent, f: EventFilter) =>
  inRange(e.date, f.from, f.to) &&
  is(f.type, e.type) &&
  is<EngagementId | null>(f.engagementId, e.engagementId) &&
  (f.attendeeId === undefined || e.attendeeIds.includes(f.attendeeId)) &&
  is(f.cancelled, e.cancelled);

const matchIncome = (n: Income, f: IncomeFilter) => inRange(n.receivedOn, f.from, f.to) && is(f.source, n.source);

const matchExpense = (x: Expense, f: ExpenseFilter) =>
  inRange(x.spentOn, f.from, f.to) && is(f.category, x.category) && is<EventId | null>(f.eventId, x.eventId);

const matchMilestone = (m: Milestone, f: MilestoneFilter) => is(f.statusKind, m.status.kind);

// ---- events + attendance ----------------------------------------------------

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];

function memoryEvents(): EventCollection {
  const table = () => data().events;

  function changeAttendees(id: EventId, change: (current: readonly MemberId[]) => MemberId[]): ClubEvent | null {
    const event = table().get(id);
    if (!event) return null;
    const updated: ClubEvent = { ...event, attendeeIds: change(event.attendeeIds) };
    table().set(id, updated);
    return structuredClone(updated);
  }

  const events = memoryCollection<ClubEvent, EventFilter>(table, matchEvent);

  return {
    ...events,
    async update(id, draft) {
      const event = table().get(id);
      return event ? events.update(id, { ...draft, attendeeIds: event.attendeeIds }) : null;
    },
    async setAttendees(id, memberIds) {
      return changeAttendees(id, () => unique(memberIds));
    },
    async addAttendee(id, memberId) {
      return changeAttendees(id, (current) => (current.includes(memberId) ? [...current] : [...current, memberId]));
    },
    async removeAttendee(id, memberId) {
      return changeAttendees(id, (current) => current.filter((existing) => existing !== memberId));
    },
  };
}

// ---- repository -------------------------------------------------------------

export function createMemoryRepository(): DashboardRepository {
  return {
    members: memoryCollection<Member, MemberFilter>(() => data().members, matchMember),
    industries: memoryCollection<Industry, IndustryFilter>(() => data().industries, matchIndustry),
    clients: memoryCollection<Client, ClientFilter>(() => data().clients, matchClient),
    engagements: memoryCollection<Engagement, EngagementFilter>(() => data().engagements, matchEngagement),
    events: memoryEvents(),
    income: memoryCollection<Income, IncomeFilter>(() => data().income, matchIncome),
    expenses: memoryCollection<Expense, ExpenseFilter>(() => data().expenses, matchExpense),
    milestones: memoryCollection<Milestone, MilestoneFilter>(() => data().milestones, matchMilestone),
  };
}

/** Throws away all changes and reloads the fixtures. For dev scripts and checks only. */
export function resetMemoryStore(): void {
  (globalThis as GlobalWithStore)[STORE_KEY] = seedData();
}
