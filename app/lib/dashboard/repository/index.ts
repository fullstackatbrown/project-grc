import { createClient } from "@supabase/supabase-js";
import type {
  Cents,
  ClassYear,
  Client,
  ClientId,
  ClubEvent,
  Email,
  Engagement,
  EngagementId,
  EngagementStatus,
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
  MilestoneStatus,
  MilestoneStatusKind,
  Percent,
  SemesterTerm,
  YearMonth,
} from "@/types/dashboard";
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

export type * from "./types";

// ---- client -----------------------------------------------------------------

function createSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("[dashboard] Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to use Supabase");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

let client: ReturnType<typeof createSupabase> | undefined;

/** Created on first use */
const db = () => (client ??= createSupabase());

/** The data from a supabase-js response. A failed query throws errors. */
function unwrap<T>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  if (error) throw new Error(`[dashboard] Supabase: ${error.message}`);
  return data as T;
}

// ---- filters ----------------------------------------------------------------

type Value = string | number | boolean;

type Condition =
  | { op: "eq" | "gte" | "lte"; column: string; value: Value }
  | { op: "in"; column: string; values: string[] }
  | { op: "or"; filters: string };

const compare =
  (op: "eq" | "gte" | "lte") =>
  (column: string, value: Value | undefined): Condition | undefined =>
    value === undefined ? undefined : { op, column, value };

const eq = compare("eq");
const onOrAfter = compare("gte");
const onOrBefore = compare("lte");

/** Case-insensitive substring match on any of the columns. */
function contains(columns: string[], text: string | undefined): Condition | undefined {
  const trimmed = text?.trim();
  if (!trimmed) return undefined;
  // Escape the LIKE wildcards, then escape again for PostgREST's quoted `or` values,
  // so commas, brackets, % and _ in the search text match literally.
  const pattern = `%${trimmed.replace(/[\\%_]/g, "\\$&")}%`.replace(/["\\]/g, "\\$&");
  return { op: "or", filters: columns.map((column) => `${column}.ilike."${pattern}"`).join(",") };
}

// ---- member lists (join tables) ---------------------------------------------

/** A join table: `column` holds the owner's id (event, engagement), `member_id` the member's. */
type Link = { table: string; column: string };

const ATTENDEES: Link = { table: "event_attendees", column: "event_id" };
const LEADS: Link = { table: "engagement_leads", column: "engagement_id" };

/** Keeps only the records linked to this member */
async function linkedTo(link: Link, memberId: MemberId | undefined): Promise<Condition | undefined> {
  if (memberId === undefined) return undefined;
  const rows = unwrap<Record<string, string>[]>(
    await db().from(link.table).select(link.column).eq("member_id", memberId),
  );
  return { op: "in", column: "id", values: rows.map((row) => row[link.column]) };
}

/** Adds members to the owner's list. Ones already there are skipped. */
async function addLinks(link: Link, ownerId: string, memberIds: readonly MemberId[]): Promise<void> {
  if (memberIds.length === 0) return;
  const rows = memberIds.map((memberId) => ({ [link.column]: ownerId, member_id: memberId }));
  unwrap(await db().from(link.table).upsert(rows, { onConflict: `${link.column},member_id`, ignoreDuplicates: true }));
}

/**
 * Makes the owner's list exactly `memberIds`, changing only the rows that differ.
 * Members in both the old and new list are never removed, and a member someone
 * else just added can't make the write fail.
 */
async function setLinks(link: Link, ownerId: string, memberIds: readonly MemberId[]): Promise<void> {
  const keep = [...new Set(memberIds)];
  let removeOthers = db().from(link.table).delete().eq(link.column, ownerId);
  if (keep.length > 0) {
    removeOthers = removeOthers.not("member_id", "in", `(${keep.map((id) => `"${id}"`).join(",")})`);
  }
  unwrap(await removeOthers);
  await addLinks(link, ownerId, keep);
}

// ---- generic table ----------------------------------------------------------

type Identified = { readonly id: string };

type TableSpec<T extends Identified, Row, Filter> = {
  table: string;
  /** The join table holding this record's member list, if it has one. */
  link?: Link & {
    memberIds: (draft: Draft<T>) => readonly MemberId[];
    /** Write the list on create only; `update` keeps the stored one. */
    createOnly?: boolean;
  };
  fromRow: (row: Row & { id: T["id"] }, memberIds: MemberId[]) => T;
  /** Every column except `id`. */
  toRow: (draft: Draft<T>) => Row;
  where: (filter: Filter) => (Condition | undefined)[] | Promise<(Condition | undefined)[]>;
};

function table<T extends Identified, Row extends object, Filter>(spec: TableSpec<T, Row, Filter>): Collection<T, Filter> {
  const columns = spec.link ? `*, links:${spec.link.table}(member_id)` : "*";
  type Stored = Row & { id: T["id"]; links?: { member_id: MemberId }[] };
  const toRecord = (row: Stored) => spec.fromRow(row, (row.links ?? []).map((link) => link.member_id));

  async function get(id: T["id"]): Promise<T | null> {
    const row = unwrap<Stored | null>(await db().from(spec.table).select(columns).eq("id", id).maybeSingle());
    return row ? toRecord(row) : null;
  }

  /** Reads a record back after a write */
  async function reload(id: T["id"]): Promise<T> {
    const record = await get(id);
    if (!record) throw new Error(`[dashboard] ${spec.table} ${id} is missing right after a write`);
    return record;
  }

  return {
    async list(filter) {
      let query = db().from(spec.table).select(columns);
      for (const condition of filter ? await spec.where(filter) : []) {
        if (!condition) continue;
        if (condition.op === "in") query = query.in(condition.column, condition.values);
        else if (condition.op === "or") query = query.or(condition.filters);
        else if (condition.op === "eq") query = query.eq(condition.column, condition.value);
        else if (condition.op === "gte") query = query.gte(condition.column, condition.value);
        else query = query.lte(condition.column, condition.value);
      }
      return unwrap<Stored[]>(await query).map(toRecord);
    },
    get,
    async create(draft) {
      const id = crypto.randomUUID() as string as T["id"];
      unwrap(await db().from(spec.table).insert({ ...spec.toRow(draft), id }));
      if (spec.link) await addLinks(spec.link, id, spec.link.memberIds(draft));
      return reload(id);
    },
    async update(id, draft) {
      const updated = unwrap<Identified[]>(
        await db().from(spec.table).update(spec.toRow(draft)).eq("id", id).select("id"),
      );
      if (updated.length === 0) return null;
      if (spec.link && !spec.link.createOnly) await setLinks(spec.link, id, spec.link.memberIds(draft));
      return reload(id);
    },
    async delete(id) {
      const deleted = unwrap<Identified[]>(await db().from(spec.table).delete().eq("id", id).select("id"));
      return deleted.length > 0;
    },
  };
}

// ---- tables -----------------------------------------------------------------

type MemberRow = {
  name: string;
  email: Email;
  role: MemberRole;
  class_year: ClassYear;
  joined_on: ISODate;
  status: MemberStatus;
};

const members = table<Member, MemberRow, MemberFilter>({
  table: "members",
  fromRow: (row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    classYear: row.class_year,
    joinedOn: row.joined_on,
    status: row.status,
  }),
  toRow: (member) => ({
    name: member.name,
    email: member.email,
    role: member.role,
    class_year: member.classYear,
    joined_on: member.joinedOn,
    status: member.status,
  }),
  where: (f) => [
    eq("status", f.status),
    eq("role", f.role),
    eq("class_year", f.classYear),
    eq("email", f.email),
    contains(["name", "email"], f.search),
  ],
});

type IndustryRow = { name: string; slug: string; icon: string | null };

const industries = table<Industry, IndustryRow, IndustryFilter>({
  table: "industries",
  fromRow: (row) => ({ id: row.id, name: row.name, slug: row.slug, icon: row.icon }),
  toRow: (industry) => ({ name: industry.name, slug: industry.slug, icon: industry.icon }),
  where: (f) => [eq("slug", f.slug)],
});

type ClientRow = {
  name: string;
  industry_id: IndustryId;
  contact_name: string | null;
  contact_email: Email | null;
};

const clients = table<Client, ClientRow, ClientFilter>({
  table: "clients",
  fromRow: (row) => ({
    id: row.id,
    name: row.name,
    industryId: row.industry_id,
    contact: row.contact_name === null ? null : { name: row.contact_name, email: row.contact_email },
  }),
  toRow: (client) => ({
    name: client.name,
    industry_id: client.industryId,
    contact_name: client.contact?.name ?? null,
    contact_email: client.contact?.email ?? null,
  }),
  where: (f) => [eq("industry_id", f.industryId)],
});

type EngagementRow = {
  client_id: ClientId;
  title: string;
  semester_term: SemesterTerm;
  semester_year: number;
  status: EngagementStatusKind;
  progress: Percent | null;
  completed_on: ISODate | null;
};

function engagementStatus(row: EngagementRow): EngagementStatus {
  switch (row.status) {
    case "active":
      return { kind: "active", progress: row.progress as Percent };
    case "completed":
      return { kind: "completed", completedOn: row.completed_on as ISODate };
    default:
      return { kind: row.status };
  }
}

const engagements = table<Engagement, EngagementRow, EngagementFilter>({
  table: "engagements",
  link: { ...LEADS, memberIds: (engagement) => engagement.leadIds },
  fromRow: (row, leadIds) => ({
    id: row.id,
    clientId: row.client_id,
    title: row.title,
    semester: { term: row.semester_term, year: row.semester_year },
    leadIds,
    status: engagementStatus(row),
  }),
  toRow: (engagement) => ({
    client_id: engagement.clientId,
    title: engagement.title,
    semester_term: engagement.semester.term,
    semester_year: engagement.semester.year,
    status: engagement.status.kind,
    progress: engagement.status.kind === "active" ? engagement.status.progress : null,
    completed_on: engagement.status.kind === "completed" ? engagement.status.completedOn : null,
  }),
  where: async (f) => [eq("client_id", f.clientId), eq("status", f.statusKind), await linkedTo(LEADS, f.leadId)],
});

type EventRow = {
  name: string;
  date: ISODate;
  type: EventType;
  engagement_id: EngagementId | null;
  cancelled: boolean;
};

function supabaseEvents(): EventCollection {
  const events = table<ClubEvent, EventRow, EventFilter>({
    table: "events",
    link: { ...ATTENDEES, memberIds: (event) => event.attendeeIds, createOnly: true },
    fromRow: (row, attendeeIds) => ({
      id: row.id,
      name: row.name,
      date: row.date,
      type: row.type,
      attendeeIds,
      engagementId: row.engagement_id,
      cancelled: row.cancelled,
    }),
    toRow: (event) => ({
      name: event.name,
      date: event.date,
      type: event.type,
      engagement_id: event.engagementId,
      cancelled: event.cancelled,
    }),
    where: async (f) => [
      onOrAfter("date", f.from),
      onOrBefore("date", f.to),
      eq("type", f.type),
      eq("engagement_id", f.engagementId),
      eq("cancelled", f.cancelled),
      await linkedTo(ATTENDEES, f.attendeeId),
    ],
  });

  /** Runs one attendance change, then returns the updated event (`null` if it doesn't exist). */
  async function changeAttendees(id: EventId, change: () => Promise<void>): Promise<ClubEvent | null> {
    if (!(await events.get(id))) return null;
    await change();
    return events.get(id);
  }

  return {
    ...events,
    setAttendees: (id, memberIds) => changeAttendees(id, () => setLinks(ATTENDEES, id, memberIds)),
    addAttendee: (id, memberId) => changeAttendees(id, () => addLinks(ATTENDEES, id, [memberId])),
    removeAttendee: (id, memberId) =>
      changeAttendees(id, async () => {
        unwrap(await db().from(ATTENDEES.table).delete().eq("event_id", id).eq("member_id", memberId));
      }),
  };
}

type IncomeRow = { description: string; amount: Cents; received_on: ISODate; source: IncomeSource };

const income = table<Income, IncomeRow, IncomeFilter>({
  table: "income",
  fromRow: (row) => ({
    kind: "income",
    id: row.id,
    description: row.description,
    amount: row.amount,
    receivedOn: row.received_on,
    source: row.source,
  }),
  toRow: (entry) => ({
    description: entry.description,
    amount: entry.amount,
    received_on: entry.receivedOn,
    source: entry.source,
  }),
  where: (f) => [onOrAfter("received_on", f.from), onOrBefore("received_on", f.to), eq("source", f.source)],
});

type ExpenseRow = {
  description: string;
  amount: Cents;
  spent_on: ISODate;
  category: ExpenseCategory;
  event_id: EventId | null;
};

const expenses = table<Expense, ExpenseRow, ExpenseFilter>({
  table: "expenses",
  fromRow: (row) => ({
    kind: "expense",
    id: row.id,
    description: row.description,
    amount: row.amount,
    spentOn: row.spent_on,
    category: row.category,
    eventId: row.event_id,
  }),
  toRow: (expense) => ({
    description: expense.description,
    amount: expense.amount,
    spent_on: expense.spentOn,
    category: expense.category,
    event_id: expense.eventId,
  }),
  where: (f) => [
    onOrAfter("spent_on", f.from),
    onOrBefore("spent_on", f.to),
    eq("category", f.category),
    eq("event_id", f.eventId),
  ],
});

type MilestoneRow = {
  title: string;
  description: string | null;
  target: YearMonth;
  status: MilestoneStatusKind;
  completed_on: ISODate | null;
};

function milestoneStatus(row: MilestoneRow): MilestoneStatus {
  return row.status === "completed"
    ? { kind: "completed", completedOn: row.completed_on as ISODate }
    : { kind: row.status };
}

const milestones = table<Milestone, MilestoneRow, MilestoneFilter>({
  table: "milestones",
  fromRow: (row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    target: row.target,
    status: milestoneStatus(row),
  }),
  toRow: (milestone) => ({
    title: milestone.title,
    description: milestone.description,
    target: milestone.target,
    status: milestone.status.kind,
    completed_on: milestone.status.kind === "completed" ? milestone.status.completedOn : null,
  }),
  where: (f) => [eq("status", f.statusKind)],
});

// ---- repository -------------------------------------------------------------

function createSupabaseRepository(): DashboardRepository {
  return {
    members,
    industries,
    clients,
    engagements,
    events: supabaseEvents(),
    income,
    expenses,
    milestones,
  };
}

let repository: DashboardRepository | undefined;

export function getRepository(): DashboardRepository {
  return (repository ??= createSupabaseRepository());
}
