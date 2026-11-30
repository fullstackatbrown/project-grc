import type { ClassYear, Email, ISODate, MemberId } from "./primitives";

export const MEMBER_ROLES = [
  "president",
  "executive_vp",
  "consulting_vp",
  "external_vp",
  "internal_vp",
  "insights_vp",
  "senior_advisor",
  "project_lead",
  "consulting_analyst",
  "insights_lead",
  "insights_fellow",
  "community_impact_head",
  "community_impact",
  "engagement_outreach_head",
  "engagement_outreach",
  "general_member",
] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const ROLE_GROUPS = [
  "executive_board",
  "consulting",
  "insights",
  "community_impact",
  "engagement_outreach",
  "general",
] as const;
export type RoleGroup = (typeof ROLE_GROUPS)[number];

export const ROLE_GROUP: Readonly<Record<MemberRole, RoleGroup>> = {
  president: "executive_board",
  executive_vp: "executive_board",
  consulting_vp: "executive_board",
  external_vp: "executive_board",
  internal_vp: "executive_board",
  insights_vp: "executive_board",
  senior_advisor: "executive_board",
  project_lead: "consulting",
  consulting_analyst: "consulting",
  insights_lead: "insights",
  insights_fellow: "insights",
  community_impact_head: "community_impact",
  community_impact: "community_impact",
  engagement_outreach_head: "engagement_outreach",
  engagement_outreach: "engagement_outreach",
  general_member: "general",
};

export const MEMBER_STATUSES = ["active", "inactive", "alumni"] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

export type Member = {
  readonly id: MemberId;
  readonly name: string;
  readonly email: Email;
  readonly role: MemberRole;
  readonly classYear: ClassYear;
  readonly joinedOn: ISODate;
  readonly status: MemberStatus;
};
