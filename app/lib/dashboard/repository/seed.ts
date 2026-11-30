import type { Client, ClubEvent, Engagement, Expense, Income, Industry, Member, Milestone } from "@/types/dashboard";
import {
  fixtureClients,
  fixtureEngagements,
  fixtureEvents,
  fixtureExpenses,
  fixtureIncome,
  fixtureIndustries,
  fixtureMembers,
  fixtureMilestones,
} from "../fixtures";

/** Every dashboard record, by entity. */
export type DashboardSnapshot = {
  members: Member[];
  industries: Industry[];
  clients: Client[];
  engagements: Engagement[];
  events: ClubEvent[];
  income: Income[];
  expenses: Expense[];
  milestones: Milestone[];
};

/** A fresh deep copy of the fixture data so that edits to the store never touch the fixtures. */
export function fixtureSnapshot(): DashboardSnapshot {
  return structuredClone({
    members: fixtureMembers,
    industries: fixtureIndustries,
    clients: fixtureClients,
    engagements: fixtureEngagements,
    events: fixtureEvents,
    income: fixtureIncome,
    expenses: fixtureExpenses,
    milestones: fixtureMilestones,
  });
}
