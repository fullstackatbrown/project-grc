import { getRepository, type DashboardRepository } from "../repository";
import { createClientService } from "./clients";
import type { ServiceContext } from "./context";
import { createEngagementService } from "./engagements";
import { createEventService } from "./events";
import { createExpenseService, createIncomeService } from "./finance";
import { createIndustryService } from "./industries";
import { createMemberService } from "./members";
import { createMilestoneService } from "./milestones";
import { createSummaryService } from "./summary";

export function createServices(repo: DashboardRepository) {
  const context: ServiceContext = { repo };
  const members = createMemberService(context);
  return {
    members,
    industries: createIndustryService(context),
    clients: createClientService(context),
    engagements: createEngagementService(context),
    events: createEventService(context, members),
    income: createIncomeService(context),
    expenses: createExpenseService(context),
    milestones: createMilestoneService(context),
    summary: createSummaryService(context),
  };
}

export type DashboardServices = ReturnType<typeof createServices>;

let services: DashboardServices | undefined;

/**
 * Entry point for all dashboard business logic. Route handlers, server
 * components and the CSV import all go through `getServices()` so that every
 * caller gets the same validation and rules.
 *
 *   `const members = await getServices().members.list({ status: "active" });`
 *
 * Server components that read this must call `await connection()` first
 * (from "next/server"), or `next build` bakes the data into the page.
 */
export function getServices(): DashboardServices {
  return (services ??= createServices(getRepository()));
}

export type { IndustryView } from "./industries";
export type { MemberView } from "./members";
export type { DashboardSummary } from "./summary";
export type { EventView } from "./views";
