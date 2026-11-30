import { notFound, validationError } from "../errors";

type Lookup<Id extends string, T> = { get(id: Id): Promise<T | null> };

/** The record whose id is in the URL path, or a 404. */
export async function findOrThrow<T extends { readonly id: string }>(
  collection: Lookup<T["id"], T>,
  id: string,
  resource: string,
): Promise<T> {
  const record = id ? await collection.get(id as T["id"]) : null;
  if (!record) throw notFound(resource, id);
  return record;
}

/** For a repository write that returns `null` when the record vanished in the meantime. */
export function orNotFound<T>(record: T | null, resource: string, id: string): T {
  if (record === null) throw notFound(resource, id);
  return record;
}

export type RefCheck ={ readonly field: string; readonly missing: () => Promise<string[]> };

/** Describes one body field that references other records (a single id, `null`, or a list). */
export function ref<Id extends string>(
  field: string,
  collection: Lookup<Id, unknown>,
  ids: Id | null | readonly Id[],
): RefCheck {
  const list: readonly Id[] = ids === null ? [] : typeof ids === "string" ? [ids] : ids;
  return {
    field,
    async missing() {
      const missing: string[] = [];
      for (const id of list) if ((await collection.get(id)) === null) missing.push(id);
      return missing;
    },
  };
}

/** A referenced id that doesn't exist is a 400 validation_error on that field (not a 404). */
export async function assertRefsExist(...checks: RefCheck[]): Promise<void> {
  const fields: Record<string, string> = {};
  for (const check of checks) {
    const missing = await check.missing();
    if (missing.length === 1) fields[check.field] = `no record with id ${JSON.stringify(missing[0])}`;
    else if (missing.length > 1) fields[check.field] = `no records with ids ${missing.map((id) => JSON.stringify(id)).join(", ")}`;
  }
  if (Object.keys(fields).length) throw validationError(fields, "Some referenced records don't exist");
}
