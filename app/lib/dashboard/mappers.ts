import {
  ENGAGEMENT_STATUS_KINDS,
  EVENT_TYPES,
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  MEMBER_ROLES,
  MEMBER_STATUSES,
  MILESTONE_STATUS_KINDS,
  err,
  ok,
  parseBoolean,
  parseClassYear,
  parseClientId,
  parseEmail,
  parseEngagementId,
  parseEventId,
  parseExpenseId,
  parseISODate,
  parseIncomeId,
  parseIndustryId,
  parseMemberId,
  parseMilestoneId,
  parseNonEmptyString,
  parseOneOf,
  parseOptionalEmail,
  parseOptionalString,
  parsePercent,
  parsePositiveDollars,
  parseSemester,
  parseYearMonth,
  yearMonthOf,
  type Client,
  type ClubEvent,
  type Contact,
  type Engagement,
  type EngagementStatus,
  type Expense,
  type Income,
  type Industry,
  type Member,
  type Milestone,
  type MilestoneStatus,
  type Result,
  type YearMonth,
} from "@/types/dashboard";
import type {
  RawClient,
  RawEngagement,
  RawEvent,
  RawExpense,
  RawIncome,
  RawIndustry,
  RawMember,
  RawMilestone,
} from "./cosmic-types";

type OkValue<R> = Extract<R, { ok: true }> extends { value: infer V } ? V : never;

function all<const Fields extends Record<string, Result<unknown>>>(
  fields: Fields,
): Result<{ -readonly [K in keyof Fields]: OkValue<Fields[K]> }> {
  const errors: string[] = [];
  const values: Record<string, unknown> = {};
  for (const [key, result] of Object.entries(fields)) {
    if (result.ok) values[key] = result.value;
    else errors.push(`${key}: ${result.error}`);
  }
  return errors.length
    ? err(errors.join("; "))
    : ok(values as { -readonly [K in keyof Fields]: OkValue<Fields[K]> });
}

function withContext<T>(label: string, raw: { id: string }, result: Result<T>): Result<T> {
  return result.ok ? result : err(`${label} ${raw.id}: ${result.error}`);
}

function selectValue(input: unknown): unknown {
  if (input && typeof input === "object" && "key" in input) return (input as { key: unknown }).key;
  return input;
}

function refId(input: unknown): unknown {
  if (input && typeof input === "object" && "id" in input) return (input as { id: unknown }).id;
  return input;
}

function parseRef<T>(parse: (input: unknown) => Result<T>) {
  return (input: unknown): Result<T> => parse(refId(input));
}

function parseOptionalRef<T>(parse: (input: unknown) => Result<T>) {
  return (input: unknown): Result<T | null> =>
    input === null || input === undefined || input === "" ? ok(null) : parse(refId(input));
}

function parseRefs<T>(parse: (input: unknown) => Result<T>) {
  return (input: unknown): Result<readonly T[]> => {
    if (input === null || input === undefined || input === "") return ok([]);
    if (!Array.isArray(input)) return err("expected a list of related objects");
    const ids: T[] = [];
    for (const item of input) {
      const parsed = parse(refId(item));
      if (!parsed.ok) return parsed;
      ids.push(parsed.value);
    }
    return ok([...new Set(ids)]);
  };
}

function parseTarget(input: unknown): Result<YearMonth> {
  const asDate = parseISODate(input);
  return asDate.ok ? ok(yearMonthOf(asDate.value)) : parseYearMonth(input);
}

export function toMember(raw: RawMember): Result<Member> {
  const m = raw.metadata;
  return withContext(
    "member",
    raw,
    all({
      id: parseMemberId(raw.id),
      name: parseNonEmptyString(raw.title, "name"),
      email: parseEmail(m.email),
      role: parseOneOf(MEMBER_ROLES, selectValue(m.role), "role"),
      classYear: parseClassYear(m.class_year),
      joinedOn: parseISODate(m.joined_on),
      status: parseOneOf(MEMBER_STATUSES, selectValue(m.status), "status"),
    }),
  );
}

export function toIndustry(raw: RawIndustry): Result<Industry> {
  return withContext(
    "industry",
    raw,
    all({
      id: parseIndustryId(raw.id),
      name: parseNonEmptyString(raw.title, "name"),
      slug: parseNonEmptyString(raw.slug, "slug"),
      icon: parseOptionalString(raw.metadata.icon),
    }),
  );
}

function parseContact(name: unknown, email: unknown): Result<Contact | null> {
  const parsedName = parseOptionalString(name);
  const parsedEmail = parseOptionalEmail(email);
  if (!parsedName.ok) return parsedName;
  if (!parsedEmail.ok) return parsedEmail;
  if (parsedName.value === null) {
    return parsedEmail.value === null ? ok(null) : err("contact email given without a contact name");
  }
  return ok({ name: parsedName.value, email: parsedEmail.value });
}

export function toClient(raw: RawClient): Result<Client> {
  const m = raw.metadata;
  return withContext(
    "client",
    raw,
    all({
      id: parseClientId(raw.id),
      name: parseNonEmptyString(raw.title, "name"),
      industryId: parseRef(parseIndustryId)(m.industry),
      contact: parseContact(m.contact_name, m.contact_email),
    }),
  );
}

function parseEngagementStatus(m: RawEngagement["metadata"]): Result<EngagementStatus> {
  const kind = parseOneOf(ENGAGEMENT_STATUS_KINDS, selectValue(m.status), "status");
  if (!kind.ok) return kind;
  switch (kind.value) {
    case "proposed":
    case "cancelled":
      return ok({ kind: kind.value });
    case "active": {
      const progress = parsePercent(m.progress ?? 0);
      return progress.ok ? ok({ kind: "active", progress: progress.value }) : progress;
    }
    case "completed": {
      const completedOn = parseISODate(m.completed_on);
      return completedOn.ok
        ? ok({ kind: "completed", completedOn: completedOn.value })
        : err(`completed engagements need completed_on (${completedOn.error})`);
    }
  }
}

export function toEngagement(raw: RawEngagement): Result<Engagement> {
  const m = raw.metadata;
  return withContext(
    "engagement",
    raw,
    all({
      id: parseEngagementId(raw.id),
      clientId: parseRef(parseClientId)(m.client),
      title: parseNonEmptyString(raw.title, "title"),
      semester: parseSemester(selectValue(m.semester_term), m.semester_year),
      leadIds: parseRefs(parseMemberId)(m.leads),
      status: parseEngagementStatus(m),
    }),
  );
}

export function toClubEvent(raw: RawEvent): Result<ClubEvent> {
  const m = raw.metadata;
  return withContext(
    "event",
    raw,
    all({
      id: parseEventId(raw.id),
      name: parseNonEmptyString(raw.title, "name"),
      date: parseISODate(m.date),
      type: parseOneOf(EVENT_TYPES, selectValue(m.type), "type"),
      attendeeIds: parseRefs(parseMemberId)(m.attendees),
      engagementId: parseOptionalRef(parseEngagementId)(m.engagement),
      cancelled: parseBoolean(m.cancelled),
    }),
  );
}

export function toIncome(raw: RawIncome): Result<Income> {
  const m = raw.metadata;
  const fields = all({
    id: parseIncomeId(raw.id),
    description: parseNonEmptyString(raw.title, "description"),
    amount: parsePositiveDollars(m.amount_usd),
    receivedOn: parseISODate(m.received_on),
    source: parseOneOf(INCOME_SOURCES, selectValue(m.source), "source"),
  });
  return withContext("income", raw, fields.ok ? ok({ kind: "income", ...fields.value }) : fields);
}

export function toExpense(raw: RawExpense): Result<Expense> {
  const m = raw.metadata;
  const fields = all({
    id: parseExpenseId(raw.id),
    description: parseNonEmptyString(raw.title, "description"),
    amount: parsePositiveDollars(m.amount_usd),
    spentOn: parseISODate(m.spent_on),
    category: parseOneOf(EXPENSE_CATEGORIES, selectValue(m.category), "category"),
    eventId: parseOptionalRef(parseEventId)(m.event),
  });
  return withContext("expense", raw, fields.ok ? ok({ kind: "expense", ...fields.value }) : fields);
}

function parseMilestoneStatus(m: RawMilestone["metadata"]): Result<MilestoneStatus> {
  const kind = parseOneOf(MILESTONE_STATUS_KINDS, selectValue(m.status), "status");
  if (!kind.ok) return kind;
  if (kind.value !== "completed") return ok({ kind: kind.value });
  const completedOn = parseISODate(m.completed_on);
  return completedOn.ok
    ? ok({ kind: "completed", completedOn: completedOn.value })
    : err(`completed milestones need completed_on (${completedOn.error})`);
}

export function toMilestone(raw: RawMilestone): Result<Milestone> {
  const m = raw.metadata;
  return withContext(
    "milestone",
    raw,
    all({
      id: parseMilestoneId(raw.id),
      title: parseNonEmptyString(raw.title, "title"),
      description: parseOptionalString(m.description),
      target: parseTarget(m.target),
      status: parseMilestoneStatus(m),
    }),
  );
}

export function mapAll<Raw, T>(raws: readonly Raw[], mapper: (raw: Raw) => Result<T>): T[] {
  const mapped: T[] = [];
  for (const raw of raws) {
    const result = mapper(raw);
    if (result.ok) mapped.push(result.value);
    else console.warn(`[dashboard] skipped invalid record: ${result.error}`);
  }
  return mapped;
}
