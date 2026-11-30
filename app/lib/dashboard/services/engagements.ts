import { compareSemesters, type Engagement } from "@/types/dashboard";
import { clubToday } from "../clock";
import { ENGAGEMENT_FIELDS, ENGAGEMENT_READ_ONLY, parseEngagement } from "../inputs/client";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import type { Draft, EngagementFilter } from "../repository";
import type { ServiceContext } from "./context";
import { assertRefsExist, findOrThrow, orNotFound, ref } from "./refs";

/** Newest semester first, then by title. */
const bySemesterThenTitle = (a: Engagement, b: Engagement) =>
  compareSemesters(b.semester, a.semester) || a.title.localeCompare(b.title);

export function createEngagementService({ repo }: ServiceContext) {
  async function assertRefs(draft: Draft<Engagement>): Promise<void> {
    await assertRefsExist(ref("clientId", repo.clients, draft.clientId), ref("leadIds", repo.members, draft.leadIds));
  }

  return {
    async list(filter: EngagementFilter = {}): Promise<Engagement[]> {
      return (await repo.engagements.list(filter)).sort(bySemesterThenTitle);
    },

    async get(id: string): Promise<Engagement> {
      return findOrThrow(repo.engagements, id, "Engagement");
    },

    async create(body: unknown): Promise<Engagement> {
      const fields = expectKnownKeys(body, ENGAGEMENT_FIELDS, ENGAGEMENT_READ_ONLY);
      const draft = expectValid(parseEngagement(fields, undefined, clubToday()));
      await assertRefs(draft);
      return repo.engagements.create(draft);
    },

    /**
     * Extras can be left out of `status`: `{"status":{"kind":"completed"}}` sets completedOn
     * to today; `{"status":{"kind":"active"}}` keeps the progress if it was already active.
     */
    async update(id: string, body: unknown): Promise<Engagement> {
      const current = await findOrThrow(repo.engagements, id, "Engagement");
      const patch = expectKnownKeys(body, ENGAGEMENT_FIELDS, ENGAGEMENT_READ_ONLY);
      const draft = expectValid(parseEngagement(mergePatch(current, patch), current, clubToday()));
      await assertRefs(draft);
      return orNotFound(await repo.engagements.update(current.id, draft), "Engagement", id);
    },

    /** Events linked to this engagement stay, with `engagementId` set to null. */
    async remove(id: string): Promise<void> {
      await repo.transaction(async (tx) => {
        const engagement = await findOrThrow(tx.engagements, id, "Engagement");
        for (const event of await tx.events.list({ engagementId: engagement.id })) {
          await tx.events.update(event.id, { ...event, engagementId: null });
        }
        await tx.engagements.delete(engagement.id);
      });
    },
  };
}
