import { err, ok, parseNonEmptyString, parseOptionalString, type Industry, type Result } from "@/types/dashboard";
import type { Draft } from "../repository";
import { collect, required, type JsonObject, type Validated } from "./fields";

export const INDUSTRY_FIELDS = ["name", "slug", "icon"] as const;
export const INDUSTRY_READ_ONLY = ["id", "clientCount"] as const;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "Food & Hunger" → "food-hunger", "Éducation" → "education". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseSlug(input: unknown): Result<string> {
  if (typeof input !== "string") return err(`slug must be a string; got ${JSON.stringify(input)}`);
  const slug = input.trim();
  return SLUG_PATTERN.test(slug)
    ? ok(slug)
    : err(`slug must be lowercase letters, numbers and single dashes (e.g. "food-hunger"); got ${JSON.stringify(input)}`);
}

/**
 * Required: name. Defaults: slug made from the name (and kept on rename, since a
 * PATCH merges over the stored slug), icon null.
 */
export function parseIndustry(body: JsonObject): Validated<Draft<Industry>> {
  const name = required(body.name, "name", (v) => parseNonEmptyString(v, "name"));
  let slug: Result<string>;
  if (body.slug !== undefined) slug = parseSlug(body.slug);
  else if (!name.ok) slug = ok(""); // the name error is reported instead
  else {
    const derived = slugify(name.value);
    slug = derived ? ok(derived) : err("couldn't make a slug from the name; send a slug");
  }
  return collect({ name, slug, icon: parseOptionalString(body.icon) });
}
