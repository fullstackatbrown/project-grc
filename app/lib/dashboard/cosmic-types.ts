export const COSMIC_TYPES = {
  members: "dashboard-members",
  industries: "industries",
  clients: "dashboard-clients",
  engagements: "engagements",
  events: "dashboard-events",
  income: "income",
  expenses: "expenses",
  milestones: "milestones",
} as const;

export type CosmicObject<Metadata> = {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly metadata: Metadata;
};

export type RawMember = CosmicObject<{
  email: unknown;
  role: unknown;
  class_year: unknown;
  joined_on: unknown;
  status: unknown;
}>;

export type RawIndustry = CosmicObject<{
  icon: unknown;
}>;

export type RawClient = CosmicObject<{
  industry: unknown;
  contact_name: unknown;
  contact_email: unknown;
}>;

export type RawEngagement = CosmicObject<{
  client: unknown;
  semester_term: unknown;
  semester_year: unknown;
  leads: unknown;
  status: unknown;
  progress: unknown;
  completed_on: unknown;
}>;

export type RawEvent = CosmicObject<{
  date: unknown;
  type: unknown;
  attendees: unknown;
  engagement: unknown;
  cancelled: unknown;
}>;

export type RawIncome = CosmicObject<{
  amount_usd: unknown;
  received_on: unknown;
  source: unknown;
}>;

export type RawExpense = CosmicObject<{
  amount_usd: unknown;
  spent_on: unknown;
  category: unknown;
  event: unknown;
}>;

export type RawMilestone = CosmicObject<{
  description: unknown;
  target: unknown;
  status: unknown;
  completed_on: unknown;
}>;
