/**
 * The storage contract for the dashboard. The services talk only to this
 * interface; `getRepository()` in ./index.ts picks the implementation.
 *
 * Today that is the in-memory store (./memory.ts). When the Prisma schema
 * exists, a Prisma implementation of `DashboardRepository` replaces it and
 * nothing above this layer changes.
 *
 * ## What an implementation must do
 * - Store and return records exactly in the shapes from @/types/dashboard.
 * - Generate ids on `create`. Ids are opaque strings (UUIDs here, cuid/uuid in Prisma).
 * - Return copies: changing a returned object must not change stored data.
 * - Nothing else. No validation, no business rules, no cascades. The services
 *   already checked references, uniqueness and delete rules before calling.
 *
 * ## What storage must be able to represent (notes for the Prisma schema)
 * - Member.email is unique (stored lowercase). Industry.slug is unique.
 * - Event ↔ Member attendance is many-to-many (`ClubEvent.attendeeIds`), and so
 *   are Engagement ↔ Member leads (`Engagement.leadIds`). Order doesn't matter.
 * - Client.contact is nullable as a whole; when present, name is required and email optional.
 * - Engagement.status is a union: proposed | active(progress 0–100) | completed(completedOn) | cancelled.
 *   Milestone.status: pending | in_progress | completed(completedOn). A status column plus
 *   nullable progress/completedOn columns works.
 * - Required references (Client.industryId, Engagement.clientId) can be RESTRICT on delete.
 *   Optional ones (Event.engagementId, Expense.eventId) can be SET NULL.
 * - Money (Income.amount, Expense.amount) is integer cents.
 * - Dates are calendar dates (YYYY-MM-DD), Milestone.target is YYYY-MM.
 *
 * ## Filters
 * Every filter field is optional, and all given fields must match (AND). Each
 * maps directly onto a Prisma `where`. `from`/`to` are inclusive. Anything that
 * depends on today's date (event "upcoming" vs "completed") is filtered by the
 * services, not here. `list` order is unspecified; services sort.
 */
import type {
  Client,
  ClientId,
  ClassYear,
  ClubEvent,
  Email,
  Engagement,
  EngagementId,
  EngagementStatusKind,
  EventId,
  EventType,
  Expense,
  ExpenseCategory,
  ISODate,
  Income,
  IncomeSource,
  Industry,
  IndustryId,
  Member,
  MemberId,
  MemberRole,
  MemberStatus,
  Milestone,
  MilestoneStatusKind,
} from "@/types/dashboard";

/** A record without its id: what `create` and `update` take. */
export type Draft<T extends { readonly id: string }> = Omit<T, "id">;

export interface Collection<T extends { readonly id: string }, Filter> {
  list(filter?: Filter): Promise<T[]>;
  /** `null` when no record has this id. */
  get(id: T["id"]): Promise<T | null>;
  /** Stores a new record with a generated id and returns it. */
  create(draft: Draft<T>): Promise<T>;
  /** Replaces the whole record (not a partial patch). `null` when the id doesn't exist. */
  update(id: T["id"], draft: Draft<T>): Promise<T | null>;
  /** `false` when the id didn't exist. */
  delete(id: T["id"]): Promise<boolean>;
}

export type MemberFilter = {
  status?: MemberStatus;
  role?: MemberRole;
  classYear?: ClassYear;
  /** Exact match on the (lowercase) email; used for the uniqueness check. */
  email?: Email;
  /** Case-insensitive substring of name or email. */
  search?: string;
};

export type IndustryFilter = {
  slug?: string;
};

export type ClientFilter = {
  industryId?: IndustryId;
};

export type EngagementFilter = {
  clientId?: ClientId;
  statusKind?: EngagementStatusKind;
  /** Engagements this member leads. */
  leadId?: MemberId;
};

export type EventFilter = {
  from?: ISODate;
  to?: ISODate;
  type?: EventType;
  engagementId?: EngagementId;
  /** Events this member attended. */
  attendeeId?: MemberId;
  cancelled?: boolean;
};

export type IncomeFilter = {
  from?: ISODate;
  to?: ISODate;
  source?: IncomeSource;
};

export type ExpenseFilter = {
  from?: ISODate;
  to?: ISODate;
  category?: ExpenseCategory;
  eventId?: EventId;
};

export type MilestoneFilter = {
  statusKind?: MilestoneStatusKind;
};

/**
 * Events add single-member attendance changes, so two people toggling
 * different members at once can't overwrite each other. On Prisma these are
 * join-table inserts/deletes. All three return `null` when the event doesn't exist.
 */
export interface EventCollection extends Collection<ClubEvent, EventFilter> {
  /** Replaces the whole attendee list. */
  setAttendees(id: EventId, memberIds: readonly MemberId[]): Promise<ClubEvent | null>;
  /** Adds one attendee. Adding someone already there changes nothing (idempotent). */
  addAttendee(id: EventId, memberId: MemberId): Promise<ClubEvent | null>;
  /** Removes one attendee. Removing someone not there changes nothing (idempotent). */
  removeAttendee(id: EventId, memberId: MemberId): Promise<ClubEvent | null>;
}

export interface DashboardRepository {
  readonly members: Collection<Member, MemberFilter>;
  readonly industries: Collection<Industry, IndustryFilter>;
  readonly clients: Collection<Client, ClientFilter>;
  readonly engagements: Collection<Engagement, EngagementFilter>;
  readonly events: EventCollection;
  readonly income: Collection<Income, IncomeFilter>;
  readonly expenses: Collection<Expense, ExpenseFilter>;
  readonly milestones: Collection<Milestone, MilestoneFilter>;

  /**
   * Runs several steps as one unit (e.g. detach a member from every event, then
   * delete them). Use the `tx` repository inside `fn`, not the outer one.
   * On Prisma this is `$transaction`. In memory it just runs `fn`: every step is
   * synchronous underneath, so nothing else can interleave, but there is no rollback.
   */
  transaction<T>(fn: (tx: DashboardRepository) => Promise<T>): Promise<T>;
}
