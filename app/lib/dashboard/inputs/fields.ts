import { err, ok, parseCents, type Cents, type Result } from "@/types/dashboard";
import { badRequest, validationError, type FieldErrors } from "../errors";

export type JsonObject = Record<string, unknown>;

/** A plain `{...}` object: not null, not an array, not a class instance. */
export function isPlainObject(value: unknown): value is JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/** Like `Result`, but a failure carries one message per field instead of one string. */
export type Validated<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly fields: FieldErrors };

type OkValue<R> = Extract<R, { ok: true }> extends { value: infer V } ? V : never;

/**
 * Combines per-field results into one object, keeping every field's error
 * (not just the first) so a form can mark all bad inputs at once.
 *
 *   collect({ name: parseNonEmptyString(body.name, "name"), email: parseEmail(body.email) })
 */
export function collect<const Fields extends Record<string, Result<unknown>>>(
  fields: Fields,
): Validated<{ -readonly [K in keyof Fields]: OkValue<Fields[K]> }> {
  const errors: Record<string, string> = {};
  const values: Record<string, unknown> = {};
  for (const [key, result] of Object.entries(fields)) {
    if (result.ok) values[key] = result.value;
    else errors[key] = result.error;
  }
  return Object.keys(errors).length
    ? { ok: false, fields: errors }
    : { ok: true, value: values as { -readonly [K in keyof Fields]: OkValue<Fields[K]> } };
}

/** Unwraps a `Validated`, throwing a 400 validation_error with the field map on failure. */
export function expectValid<T>(validated: Validated<T>, message?: string): T {
  if (validated.ok) return validated.value;
  throw validationError(validated.fields, message);
}

/**
 * Checks a body's keys. Writable keys are kept; read-only keys (e.g. `id`, or
 * derived values like `eventsAttended`) are dropped, so GET output can be sent
 * straight back as a PATCH. Anything else is an error.
 */
export function checkKeys(
  body: JsonObject,
  writable: readonly string[],
  readOnly: readonly string[] = [],
): Result<JsonObject> {
  const kept: JsonObject = {};
  const unknown: string[] = [];
  for (const [key, value] of Object.entries(body)) {
    if (writable.includes(key)) kept[key] = value;
    else if (!readOnly.includes(key)) unknown.push(key);
  }
  return unknown.length
    ? err(`Unknown field${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}. Allowed: ${writable.join(", ")}`)
    : ok(kept);
}

/** `checkKeys` for a request body: must be a JSON object, and unknown keys are a 400 bad_request. */
export function expectKnownKeys(
  body: unknown,
  writable: readonly string[],
  readOnly: readonly string[] = [],
): JsonObject {
  if (!isPlainObject(body)) throw badRequest("Request body must be a JSON object");
  const checked = checkKeys(body, writable, readOnly);
  if (!checked.ok) throw badRequest(checked.error);
  return checked.value;
}

/**
 * Applies a PATCH body to a stored record: returns a copy of `stored` in which
 * every key sent in `patch` overwrites the stored value. Keys not sent keep
 * their stored values.
 */
export function mergePatch(stored: object, patch: JsonObject): JsonObject {
  return { ...(stored as JsonObject), ...patch };
}

/** Gives a missing field a clear "is required" message instead of a type error. */
export function required<T>(input: unknown, label: string, parse: (input: unknown) => Result<T>): Result<T> {
  return input === undefined ? err(`${label} is required`) : parse(input);
}

/** Money in the API is integer cents, sent as a JSON number. 12.5 or "1250" is rejected. */
export function parsePositiveCents(input: unknown, label = "amount"): Result<Cents> {
  if (typeof input !== "number") return err(`${label} must be a number of cents; got ${JSON.stringify(input)}`);
  const cents = parseCents(input);
  if (!cents.ok) return err(`${label} must be a whole number of cents (e.g. 1250 for $12.50); got ${input}`);
  return cents.value > 0 ? cents : err(`${label} must be greater than zero`);
}

/** A list of ids: must be an array; duplicates are dropped, order is kept. */
export function parseIdList<T>(parse: (input: unknown) => Result<T>, label: string) {
  return (input: unknown): Result<readonly T[]> => {
    if (!Array.isArray(input)) return err(`${label} must be a list of ids`);
    const ids: T[] = [];
    for (const item of input) {
      const parsed = parse(item);
      if (!parsed.ok) return err(`${label}: ${parsed.error}`);
      if (!ids.includes(parsed.value)) ids.push(parsed.value);
    }
    return ok(ids);
  };
}

/** An optional reference: `null` means "none". */
export function parseNullableId<T>(parse: (input: unknown) => Result<T>) {
  return (input: unknown): Result<T | null> => (input === null ? ok(null) : parse(input));
}

/** A status union as sent by a client: the kind plus any extra fields (progress, completedOn). */
export type KindInput<K extends string> = { readonly kind: K; readonly fields: JsonObject };

/**
 * First step of parsing a status union. The status must be an object with a
 * `kind`, e.g. `{ "kind": "active", "progress": 40 }`. This checks that `kind`
 * is one of `kinds` and splits it from the remaining keys, which are returned
 * unchecked as `fields`. The entity's own parser (parseEngagementStatus,
 * parseMilestoneStatus) then checks or fills in those extra fields.
 */
export function parseKindInput<const K extends string>(
  kinds: readonly K[],
  input: unknown,
  label: string,
): Result<KindInput<K>> {
  if (!isPlainObject(input)) {
    return err(`${label} must be an object like { "kind": "${kinds[0]}" }; got ${JSON.stringify(input)}`);
  }
  const { kind, ...fields } = input;
  if (typeof kind !== "string" || !(kinds as readonly string[]).includes(kind)) {
    return err(`${label} must be one of ${kinds.join(", ")}; got ${JSON.stringify(kind)}`);
  }
  return ok({ kind: kind as K, fields });
}
