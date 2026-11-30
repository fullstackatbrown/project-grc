import {
  MILESTONE_STATUS_KINDS,
  err,
  ok,
  parseISODate,
  parseNonEmptyString,
  parseOneOf,
  parseOptionalString,
  parseYearMonth,
  type ISODate,
  type Milestone,
  type MilestoneStatus,
  type Result,
} from "@/types/dashboard";
import type { Draft, MilestoneFilter } from "../repository";
import { collect, parseKindInput, required, type JsonObject, type Validated } from "./fields";
import { readQuery } from "./query";

export const MILESTONE_FIELDS = ["title", "description", "target", "status"] as const;
export const MILESTONE_READ_ONLY = ["id"] as const;

/**
 * Accepts `{ "kind": "pending" }`, `{ "kind": "in_progress" }` or
 * `{ "kind": "completed", "completedOn": "2026-11-29" }`.
 * completedOn is kept if it was already completed, otherwise it defaults to today.
 */
export function parseMilestoneStatus(
  input: unknown,
  previous: MilestoneStatus | undefined,
  today: ISODate,
): Result<MilestoneStatus> {
  const parsed = parseKindInput(MILESTONE_STATUS_KINDS, input, "status");
  if (!parsed.ok) return parsed;
  const { kind, fields } = parsed.value;
  if (kind !== "completed") return ok({ kind });
  const completedOn = parseISODate(fields.completedOn ?? (previous?.kind === "completed" ? previous.completedOn : today));
  return completedOn.ok ? ok({ kind, completedOn: completedOn.value }) : err(`completedOn: ${completedOn.error}`);
}

/** Required: title, target (YYYY-MM), status. Default: description null. */
export function parseMilestone(
  body: JsonObject,
  previous: Milestone | undefined,
  today: ISODate,
): Validated<Draft<Milestone>> {
  const description = parseOptionalString(body.description);
  return collect({
    title: required(body.title, "title", (v) => parseNonEmptyString(v, "title")),
    description: description.ok ? description : err("description must be a string or null"),
    target: required(body.target, "target", parseYearMonth),
    status: required(body.status, "status", (v) => parseMilestoneStatus(v, previous?.status, today)),
  });
}

/** `GET /milestones?status=` */
export function parseMilestoneQuery(params: URLSearchParams): MilestoneFilter {
  const { status } = readQuery(params, {
    status: (raw: string) => parseOneOf(MILESTONE_STATUS_KINDS, raw, "status"),
  });
  return status === undefined ? {} : { statusKind: status };
}
