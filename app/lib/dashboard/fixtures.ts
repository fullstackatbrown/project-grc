import type {
  RawClient,
  RawEngagement,
  RawEvent,
  RawExpense,
  RawIncome,
  RawIndustry,
  RawMember,
  RawMilestone,
} from "./cosmic-types";
import {
  mapAll,
  toClient,
  toClubEvent,
  toEngagement,
  toExpense,
  toIncome,
  toIndustry,
  toMember,
  toMilestone,
} from "./mappers";

const rawMembers: RawMember[] = [
  ["m1", "Member One", "president", 2026],
  ["m2", "Member Two", "executive_vp", 2026],
  ["m3", "Member Three", "consulting_vp", 2027],
  ["m4", "Member Four", "project_lead", 2028],
  ["m5", "Member Five", "project_lead", 2028],
  ["m6", "Member Six", "consulting_analyst", 2029],
  ["m7", "Member Seven", "consulting_analyst", 2029],
  ["m8", "Member Eight", "insights_fellow", 2029],
].map(([id, title, role, classYear]) => ({
  id: String(id),
  title: String(title),
  slug: String(id),
  metadata: {
    email: `${id}@example.edu`,
    role,
    class_year: classYear,
    joined_on: "2025-09-01",
    status: "active",
  },
}));

const rawIndustries: RawIndustry[] = [
  { id: "i1", title: "Education", slug: "education", metadata: { icon: "🎓" } },
  { id: "i2", title: "Environment", slug: "environment", metadata: { icon: "🌿" } },
  { id: "i3", title: "Food & Hunger", slug: "food-hunger", metadata: { icon: "🍽️" } },
];

const rawClients: RawClient[] = [
  { id: "c1", title: "Example Education Nonprofit", slug: "c1", metadata: { industry: "i1", contact_name: "Contact One", contact_email: "contact1@example.org" } },
  { id: "c2", title: "Example Environmental Group", slug: "c2", metadata: { industry: "i2", contact_name: "Contact Two", contact_email: null } },
  { id: "c3", title: "Example Food Bank", slug: "c3", metadata: { industry: "i3", contact_name: null, contact_email: null } },
];

const rawEngagements: RawEngagement[] = [
  { id: "g1", title: "Program Evaluation", slug: "g1", metadata: { client: "c1", semester_term: "fall", semester_year: 2026, leads: ["m4"], status: "active", progress: 70, completed_on: null } },
  { id: "g2", title: "Grant Strategy", slug: "g2", metadata: { client: "c2", semester_term: "fall", semester_year: 2026, leads: ["m5"], status: "active", progress: 40, completed_on: null } },
  { id: "g3", title: "Operations Efficiency", slug: "g3", metadata: { client: "c3", semester_term: "spring", semester_year: 2026, leads: ["m4"], status: "completed", progress: null, completed_on: "2026-05-01" } },
];

const rawEvents: RawEvent[] = [
  { id: "e1", title: "Kickoff Meeting", slug: "e1", metadata: { date: "2026-09-10", type: "general", attendees: ["m1", "m2", "m3", "m8"], engagement: null, cancelled: false } },
  { id: "e2", title: "Client Workshop", slug: "e2", metadata: { date: "2026-10-05", type: "client", attendees: ["m1", "m4", "m6"], engagement: "g1", cancelled: false } },
  { id: "e3", title: "Fall Recruiting", slug: "e3", metadata: { date: "2026-09-20", type: "recruiting", attendees: ["m2", "m3", "m5", "m8"], engagement: null, cancelled: false } },
  { id: "e4", title: "Strategy Retreat", slug: "e4", metadata: { date: "2027-02-10", type: "internal", attendees: [], engagement: null, cancelled: false } },
];

const rawIncome: RawIncome[] = [
  { id: "n1", title: "University Allocation", slug: "n1", metadata: { amount_usd: 2000, received_on: "2026-09-01", source: "university_allocation" } },
  { id: "n2", title: "Fundraiser Proceeds", slug: "n2", metadata: { amount_usd: 850, received_on: "2026-10-15", source: "fundraiser" } },
];

const rawExpenses: RawExpense[] = [
  { id: "x1", title: "Kickoff Catering", slug: "x1", metadata: { amount_usd: 450, spent_on: "2026-09-10", category: "catering", event: "e1" } },
  { id: "x2", title: "Marketing Materials", slug: "x2", metadata: { amount_usd: 200, spent_on: "2026-09-15", category: "marketing", event: null } },
  { id: "x3", title: "Software Tools", slug: "x3", metadata: { amount_usd: 119.99, spent_on: "2026-10-01", category: "software", event: null } },
];

const rawMilestones: RawMilestone[] = [
  { id: "s1", title: "Club founding & registration", slug: "s1", metadata: { description: null, target: "2024-09", status: "completed", completed_on: "2024-09-20" } },
  { id: "s2", title: "First client project delivered", slug: "s2", metadata: { description: null, target: "2024-12", status: "completed", completed_on: "2024-12-10" } },
  { id: "s3", title: "Reach 40 members", slug: "s3", metadata: { description: null, target: "2026-03", status: "in_progress", completed_on: null } },
  { id: "s4", title: "5 active client projects", slug: "s4", metadata: { description: null, target: "2027-05", status: "pending", completed_on: null } },
  { id: "s5", title: "Launch annual impact report", slug: "s5", metadata: { description: "Public summary of the year's engagements.", target: "2027-08", status: "pending", completed_on: null } },
];

export const fixtureMembers = mapAll(rawMembers, toMember);
export const fixtureIndustries = mapAll(rawIndustries, toIndustry);
export const fixtureClients = mapAll(rawClients, toClient);
export const fixtureEngagements = mapAll(rawEngagements, toEngagement);
export const fixtureEvents = mapAll(rawEvents, toClubEvent);
export const fixtureIncome = mapAll(rawIncome, toIncome);
export const fixtureExpenses = mapAll(rawExpenses, toExpense);
export const fixtureMilestones = mapAll(rawMilestones, toMilestone);
