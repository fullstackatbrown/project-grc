import {
  EVENT_TYPES,
  parseBoolean,
  parseEngagementId,
  parseISODate,
  parseMemberId,
  parseNonEmptyString,
  parseOneOf,
  type ClubEvent,
  type EventStatus,
  type MemberId,
} from "@/types/dashboard";
import type { Draft, EventFilter } from "../repository";
import {
  collect,
  expectKnownKeys,
  expectValid,
  parseIdList,
  parseNullableId,
  required,
  type JsonObject,
  type Validated,
} from "./fields";
import { queryDate, queryOneOf, readQuery } from "./query";

export const EVENT_FIELDS = ["name", "date", "type", "attendeeIds", "engagementId", "cancelled"] as const;
export const EVENT_READ_ONLY = ["id", "status", "attendance"] as const;

export const EVENT_STATUSES = ["upcoming", "completed", "cancelled"] as const satisfies readonly EventStatus[];

export const parseAttendeeIds = parseIdList(parseMemberId, "attendeeIds");

/** Required: name, date, type. Defaults: attendeeIds [], engagementId null, cancelled false. */
export function parseEvent(body: JsonObject): Validated<Draft<ClubEvent>> {
  return collect({
    name: required(body.name, "name", (v) => parseNonEmptyString(v, "name")),
    date: required(body.date, "date", parseISODate),
    type: required(body.type, "type", (v) => parseOneOf(EVENT_TYPES, v, "type")),
    attendeeIds: parseAttendeeIds(body.attendeeIds ?? []),
    engagementId: parseNullableId(parseEngagementId)(body.engagementId ?? null),
    cancelled: parseBoolean(body.cancelled ?? false),
  });
}

/** `PUT /events/{id}/attendees` body: `{ "memberIds": [...] }`. */
export function parseAttendeeList(body: unknown): readonly MemberId[] {
  const fields = expectKnownKeys(body, ["memberIds"]);
  const parsed = collect({ memberIds: required(fields.memberIds, "memberIds", parseIdList(parseMemberId, "memberIds")) });
  return expectValid(parsed).memberIds;
}

export type EventQuery = EventFilter & { status?: EventStatus };

/** `GET /events?status=&type=&from=&to=&engagementId=&attendeeId=` */
export function parseEventQuery(params: URLSearchParams): EventQuery {
  return readQuery(params, {
    status: queryOneOf(EVENT_STATUSES, "status"),
    type: queryOneOf(EVENT_TYPES, "type"),
    from: queryDate,
    to: queryDate,
    engagementId: parseEngagementId,
    attendeeId: parseMemberId,
  });
}
