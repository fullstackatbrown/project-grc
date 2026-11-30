import type { Client } from "@/types/dashboard";
import { conflict } from "../errors";
import { CLIENT_FIELDS, CLIENT_READ_ONLY, parseClient } from "../inputs/client";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import type { ClientFilter } from "../repository";
import type { ServiceContext } from "./context";
import { assertRefsExist, findOrThrow, orNotFound, ref } from "./refs";
import { byName } from "./views";

export function createClientService({ repo }: ServiceContext) {
  return {
    /** Clients matching the filter, sorted by name. */
    async list(filter: ClientFilter = {}): Promise<Client[]> {
      return (await repo.clients.list(filter)).sort(byName);
    },

    async get(id: string): Promise<Client> {
      return findOrThrow(repo.clients, id, "Client");
    },

    async create(body: unknown): Promise<Client> {
      const draft = expectValid(parseClient(expectKnownKeys(body, CLIENT_FIELDS, CLIENT_READ_ONLY)));
      await assertRefsExist(ref("industryId", repo.industries, draft.industryId));
      return repo.clients.create(draft);
    },

    /** `contact` is replaced whole; send `"contact": null` to clear it. */
    async update(id: string, body: unknown): Promise<Client> {
      const current = await findOrThrow(repo.clients, id, "Client");
      const patch = expectKnownKeys(body, CLIENT_FIELDS, CLIENT_READ_ONLY);
      const draft = expectValid(parseClient(mergePatch(current, patch)));
      await assertRefsExist(ref("industryId", repo.industries, draft.industryId));
      return orNotFound(await repo.clients.update(current.id, draft), "Client", id);
    },

    /** Blocked (409) while the client has engagements. */
    async remove(id: string): Promise<void> {
      await repo.transaction(async (tx) => {
        const client = await findOrThrow(tx.clients, id, "Client");
        const engagements = await tx.engagements.list({ clientId: client.id });
        if (engagements.length) {
          throw conflict(
            `Client "${client.name}" still has ${engagements.length} engagement(s). Delete them first.`,
            { engagementIds: engagements.map((engagement) => engagement.id) },
          );
        }
        await tx.clients.delete(client.id);
      });
    },
  };
}
