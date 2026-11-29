import type { EngagementStatusKind } from "./client";
import type { EventStatus, EventType } from "./event";
import type { ExpenseCategory, IncomeSource } from "./finance";
import type { MemberRole, MemberStatus, RoleGroup } from "./member";
import type { MilestoneStatusKind } from "./milestone";
import type { SemesterTerm } from "./primitives";

export const MEMBER_ROLE_LABELS: Readonly<Record<MemberRole, string>> = {
  president: "President",
  executive_vp: "Executive VP",
  consulting_vp: "Consulting VP",
  external_vp: "External VP",
  internal_vp: "Internal VP",
  insights_vp: "Insights VP",
  senior_advisor: "Senior Advisor",
  project_lead: "Project Lead",
  consulting_analyst: "Consulting Analyst",
  insights_lead: "Insights Lead",
  insights_fellow: "Insights Fellow",
  community_impact_head: "Head of Community Impact",
  community_impact: "Community Impact",
  engagement_outreach_head: "Head of Engagements & Outreach",
  engagement_outreach: "Engagements & Outreach",
  general_member: "General Member",
};

export const ROLE_GROUP_LABELS: Readonly<Record<RoleGroup, string>> = {
  executive_board: "Executive Board",
  consulting: "Consulting",
  insights: "Insights",
  community_impact: "Community Impact",
  engagement_outreach: "Engagements & Outreach",
  general: "General",
};

export const MEMBER_STATUS_LABELS: Readonly<Record<MemberStatus, string>> = {
  active: "Active",
  inactive: "Inactive",
  alumni: "Alumni",
};

export const EVENT_TYPE_LABELS: Readonly<Record<EventType, string>> = {
  general: "General",
  client: "Client",
  recruiting: "Recruiting",
  internal: "Internal",
  social: "Social",
};

export const EVENT_STATUS_LABELS: Readonly<Record<EventStatus, string>> = {
  upcoming: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ENGAGEMENT_STATUS_LABELS: Readonly<Record<EngagementStatusKind, string>> = {
  proposed: "Proposed",
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const INCOME_SOURCE_LABELS: Readonly<Record<IncomeSource, string>> = {
  university_allocation: "University Allocation",
  fundraiser: "Fundraiser",
  grant: "Grant",
  sponsorship: "Sponsorship",
  dues: "Member Dues",
  other: "Other",
};

export const EXPENSE_CATEGORY_LABELS: Readonly<Record<ExpenseCategory, string>> = {
  events: "Events",
  catering: "Catering",
  marketing: "Marketing",
  software: "Software",
  travel: "Travel",
  supplies: "Supplies",
  other: "Other",
};

export const MILESTONE_STATUS_LABELS: Readonly<Record<MilestoneStatusKind, string>> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

export const SEMESTER_TERM_LABELS: Readonly<Record<SemesterTerm, string>> = {
  fall: "Fall",
  spring: "Spring",
};
