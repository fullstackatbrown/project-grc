import { createMemoryRepository } from "./memory";
import type { DashboardRepository } from "./types";

export type * from "./types";

let repository: DashboardRepository | undefined;

/**
 * The one place that decides which storage the dashboard uses.
 * When the Prisma repository exists, return it here instead.
 */
export function getRepository(): DashboardRepository {
  return (repository ??= createMemoryRepository());
}
