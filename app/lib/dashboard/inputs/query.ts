import {
  err,
  ok,
  parseClassYear,
  parseISODate,
  parseNonEmptyString,
  parseOneOf,
  type ClassYear,
  type ISODate,
  type Result,
} from "@/types/dashboard";
import { badRequest } from "../errors";

/** Parses one query value (always a string in the URL). */
export type QueryParser<T> = (raw: string) => Result<T>;

type Parsed<Spec> = { -readonly [K in keyof Spec]?: Spec[K] extends QueryParser<infer T> ? T : never };

/**
 * Reads the query string against a spec of allowed keys.
 *
 *   const filter = readQuery(searchParams, { status: queryOneOf(MEMBER_STATUSES, "status") });
 *   // filter: { status?: MemberStatus }
 */
export function readQuery<const Spec extends Record<string, QueryParser<unknown>>>(
  params: URLSearchParams,
  spec: Spec,
): Parsed<Spec> {
  const errors: string[] = [];
  const values: Record<string, unknown> = {};
  for (const key of new Set(params.keys())) {
    const parse = Object.hasOwn(spec, key) ? spec[key] : undefined;
    if (!parse) {
      errors.push(`unknown filter "${key}" (allowed: ${Object.keys(spec).join(", ") || "none"})`);
      continue;
    }
    const all = params.getAll(key);
    if (all.length > 1) {
      errors.push(`"${key}" was given more than once`);
      continue;
    }
    const parsed = parse(all[0]);
    if (parsed.ok) values[key] = parsed.value;
    else errors.push(`${key}: ${parsed.error}`);
  }
  if (errors.length) throw badRequest(`Invalid query: ${errors.join("; ")}`);
  return values as Parsed<Spec>;
}

/** For endpoints that take no filters: any query key is a 400. */
export function expectNoQuery(params: URLSearchParams): void {
  readQuery(params, {});
}

/** A 4-digit academic start year, e.g. 2026 for Jul 2026 – Jun 2027. */
export const queryAcademicYear: QueryParser<number> = (raw) =>
  /^\d{4}$/.test(raw) ? ok(Number(raw)) : err(`must be a 4-digit year like 2026; got ${JSON.stringify(raw)}`);

export const queryString =(label: string): QueryParser<string> => (raw) => parseNonEmptyString(raw, label);

export const queryOneOf =
  <const T extends string>(options: readonly T[], label: string): QueryParser<T> =>
  (raw) =>
    parseOneOf(options, raw, label);

export const queryDate: QueryParser<ISODate> = (raw) => parseISODate(raw);

export const queryClassYear: QueryParser<ClassYear> = (raw) => parseClassYear(raw);

export const queryBoolean: QueryParser<boolean> = (raw) =>
  raw === "true" ? ok(true) : raw === "false" ? ok(false) : err(`must be true or false; got ${JSON.stringify(raw)}`);
