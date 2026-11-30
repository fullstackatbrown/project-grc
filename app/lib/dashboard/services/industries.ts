import type { Industry, IndustryId } from "@/types/dashboard";
import { conflict } from "../errors";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import { INDUSTRY_FIELDS, INDUSTRY_READ_ONLY, parseIndustry } from "../inputs/industry";
import type { ServiceContext } from "./context";
import { findOrThrow, orNotFound } from "./refs";
import { byName } from "./views";

export type IndustryView = Industry & {
  /** Clients in this industry. */
  readonly clientCount: number;
};

export function createIndustryService({ repo }: ServiceContext) {
  async function withClientCounts(industries: readonly Industry[]): Promise<IndustryView[]> {
    const clients = await repo.clients.list();
    return industries.map((industry) => ({
      ...industry,
      clientCount: clients.filter((client) => client.industryId === industry.id).length,
    }));
  }

  async function assertSlugFree(slug: string, exceptId?: IndustryId): Promise<void> {
    const sameSlug = await repo.industries.list({ slug });
    if (sameSlug.some((industry) => industry.id !== exceptId)) {
      throw conflict(`An industry with slug "${slug}" already exists`, { field: "slug" });
    }
  }

  return {
    /** All industries, sorted by name. */
    async list(): Promise<IndustryView[]> {
      return (await withClientCounts(await repo.industries.list())).sort(byName);
    },

    async get(id: string): Promise<IndustryView> {
      const [view] = await withClientCounts([await findOrThrow(repo.industries, id, "Industry")]);
      return view;
    },

    async create(body: unknown): Promise<IndustryView> {
      const draft = expectValid(parseIndustry(expectKnownKeys(body, INDUSTRY_FIELDS, INDUSTRY_READ_ONLY)));
      await assertSlugFree(draft.slug);
      const [view] = await withClientCounts([await repo.industries.create(draft)]);
      return view;
    },

    /** Renaming keeps the slug unless a new slug is sent. */
    async update(id: string, body: unknown): Promise<IndustryView> {
      const current = await findOrThrow(repo.industries, id, "Industry");
      const patch = expectKnownKeys(body, INDUSTRY_FIELDS, INDUSTRY_READ_ONLY);
      const draft = expectValid(parseIndustry(mergePatch(current, patch)));
      await assertSlugFree(draft.slug, current.id);
      const updated = orNotFound(await repo.industries.update(current.id, draft), "Industry", id);
      const [view] = await withClientCounts([updated]);
      return view;
    },

    /** Blocked (409) while any client is in this industry. */
    async remove(id: string): Promise<void> {
      await repo.transaction(async (tx) => {
        const industry = await findOrThrow(tx.industries, id, "Industry");
        const clients = await tx.clients.list({ industryId: industry.id });
        if (clients.length) {
          throw conflict(
            `Industry "${industry.name}" still has ${clients.length} client(s). Move them to another industry or delete them first.`,
            { clientIds: clients.map((client) => client.id) },
          );
        }
        await tx.industries.delete(industry.id);
      });
    },
  };
}
