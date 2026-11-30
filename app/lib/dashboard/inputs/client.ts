import {
  ENGAGEMENT_STATUS_KINDS,
  err,
  ok,
  parseClientId,
  parseISODate,
  parseIndustryId,
  parseMemberId,
  parseNonEmptyString,
  parseOneOf,
  parseOptionalEmail,
  parsePercent,
  parseSemester,
  type Client,
  type Contact,
  type Engagement,
  type EngagementStatus,
  type ISODate,
  type Result,
  type Semester,
} from "@/types/dashboard";
import type { ClientFilter, Draft, EngagementFilter } from "../repository";
import {
  checkKeys,
  collect,
  isPlainObject,
  parseIdList,
  parseKindInput,
  required,
  type JsonObject,
  type Validated,
} from "./fields";
import { readQuery } from "./query";

// ---- clients ----------------------------------------------------------------

export const CLIENT_FIELDS = ["name", "industryId", "contact"] as const;
export const CLIENT_READ_ONLY = ["id"] as const;

/** `null` or `{ name, email? }`. */
function parseContactInput(input: unknown): Result<Contact | null> {
  if (input === null || input === undefined) return ok(null);
  if (!isPlainObject(input)) return err('contact must be { "name": ..., "email": ... } or null');
  const keys = checkKeys(input, ["name", "email"]);
  if (!keys.ok) return err(`contact: ${keys.error}`);
  const name = parseNonEmptyString(input.name, "contact name");
  if (!name.ok) return name;
  const email = parseOptionalEmail(input.email);
  if (!email.ok) return err(`contact: ${email.error}`);
  return ok({ name: name.value, email: email.value });
}

/** Required: name, industryId. Default: contact null. */
export function parseClient(body: JsonObject): Validated<Draft<Client>> {
  return collect({
    name: required(body.name, "name", (v) => parseNonEmptyString(v, "name")),
    industryId: required(body.industryId, "industryId", parseIndustryId),
    contact: parseContactInput(body.contact),
  });
}

/** `GET /clients?industryId=` */
export function parseClientQuery(params: URLSearchParams): ClientFilter {
  return readQuery(params, { industryId: parseIndustryId });
}

// ---- engagements ------------------------------------------------------------

export const ENGAGEMENT_FIELDS = ["clientId", "title", "semester", "leadIds", "status"] as const;
export const ENGAGEMENT_READ_ONLY = ["id"] as const;

function parseSemesterInput(input: unknown): Result<Semester> {
  if (!isPlainObject(input)) return err('semester must be { "term": "fall" | "spring", "year": 2026 }');
  return parseSemester(input.term, input.year);
}

/**
 * Accepts `{ "kind": "active", "progress": 40 }`, `{ "kind": "completed", "completedOn": "2026-11-29" }`,
 * `{ "kind": "proposed" }` or `{ "kind": "cancelled" }`.
 * Missing extras come from the previous status when the kind is unchanged,
 * otherwise progress → 0 and completedOn → today.
 */
export function parseEngagementStatus(
  input: unknown,
  previous: EngagementStatus | undefined,
  today: ISODate,
): Result<EngagementStatus> {
  const parsed = parseKindInput(ENGAGEMENT_STATUS_KINDS, input, "status");
  if (!parsed.ok) return parsed;
  const { kind, fields } = parsed.value;
  switch (kind) {
    case "proposed":
    case "cancelled":
      return ok({ kind });
    case "active": {
      const progress = parsePercent(fields.progress ?? (previous?.kind === "active" ? previous.progress : 0));
      return progress.ok ? ok({ kind, progress: progress.value }) : err(`progress: ${progress.error}`);
    }
    case "completed": {
      const completedOn = parseISODate(
        fields.completedOn ?? (previous?.kind === "completed" ? previous.completedOn : today),
      );
      return completedOn.ok ? ok({ kind, completedOn: completedOn.value }) : err(`completedOn: ${completedOn.error}`);
    }
  }
}

/** Required: clientId, title, semester, status. Default: leadIds []. */
export function parseEngagement(
  body: JsonObject,
  previous: Engagement | undefined,
  today: ISODate,
): Validated<Draft<Engagement>> {
  return collect({
    clientId: required(body.clientId, "clientId", parseClientId),
    title: required(body.title, "title", (v) => parseNonEmptyString(v, "title")),
    semester: required(body.semester, "semester", parseSemesterInput),
    leadIds: parseIdList(parseMemberId, "leadIds")(body.leadIds ?? []),
    status: required(body.status, "status", (v) => parseEngagementStatus(v, previous?.status, today)),
  });
}

/** `GET /engagements?clientId=&status=&leadId=` */
export function parseEngagementQuery(params: URLSearchParams): EngagementFilter {
  const { status, ...filter } = readQuery(params, {
    clientId: parseClientId,
    status: (raw: string) => parseOneOf(ENGAGEMENT_STATUS_KINDS, raw, "status"),
    leadId: parseMemberId,
  });
  return status === undefined ? filter : { ...filter, statusKind: status };
}
