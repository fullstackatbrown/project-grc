import type { DashboardRepository } from "../repository";

/** What every service is built from. */
export type ServiceContext = {
  readonly repo: DashboardRepository;
};
