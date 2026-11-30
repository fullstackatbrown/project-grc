import {
  MEMBER_ROLES,
  MEMBER_STATUSES,
  parseClassYear,
  parseEmail,
  parseISODate,
  parseNonEmptyString,
  parseOneOf,
  type ISODate,
  type Member,
} from "@/types/dashboard";
import type { Draft, MemberFilter } from "../repository";
import { collect, required, type JsonObject, type Validated } from "./fields";
import { queryClassYear, queryOneOf, queryString, readQuery } from "./query";

/** Keys a member body may set. */
export const MEMBER_FIELDS = ["name", "email", "role", "classYear", "joinedOn", "status"] as const;
/** Keys that appear in API output; accepted in a body but ignored. */
export const MEMBER_READ_ONLY = ["id", "eventsAttended"] as const;

/**
 * A full member (create body, or stored record merged with a PATCH).
 * Required: name, email, role, classYear. Defaults: status "active", joinedOn today.
 */
export function parseMember(body: JsonObject, today: ISODate): Validated<Draft<Member>> {
  return collect({
    name: required(body.name, "name", (v) => parseNonEmptyString(v, "name")),
    email: required(body.email, "email", parseEmail),
    role: required(body.role, "role", (v) => parseOneOf(MEMBER_ROLES, v, "role")),
    classYear: required(body.classYear, "classYear", parseClassYear),
    joinedOn: parseISODate(body.joinedOn ?? today),
    status: parseOneOf(MEMBER_STATUSES, body.status ?? "active", "status"),
  });
}

/** `GET /members?status=&role=&classYear=&q=` */
export function parseMemberQuery(params: URLSearchParams): MemberFilter {
  const { q, ...filter } = readQuery(params, {
    status: queryOneOf(MEMBER_STATUSES, "status"),
    role: queryOneOf(MEMBER_ROLES, "role"),
    classYear: queryClassYear,
    q: queryString("q"),
  });
  return q === undefined ? filter : { ...filter, search: q };
}
