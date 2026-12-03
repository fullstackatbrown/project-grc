import { MEMBER_ROLES, MEMBER_ROLE_LABELS } from "@/types/dashboard";
import type { MemberBody, MemberView } from "@/app/lib/api/contract";
import { roleBreakdown } from "@/app/lib/dashboard/derive";
import { CHART_COLORS } from "../components/chartColors";

export type MemberForm = {
  name: string;
  email: string;
  role: MemberBody["role"];
  classYear: string;
  status: NonNullable<MemberBody["status"]>;
};

export const EMPTY_MEMBER_FORM: MemberForm = {
  name: "",
  email: "",
  role: "general_member",
  classYear: "",
  status: "active",
};

export function memberRoleFromCsv(value: string): MemberBody["role"] {
  const normalized = value.trim().toLowerCase();
  const key = normalized.replace(/&/g, "and").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const keyMatch = MEMBER_ROLES.find((role) => role === key);
  if (keyMatch) return keyMatch;

  const labelMatch = MEMBER_ROLES.find((role) => MEMBER_ROLE_LABELS[role].toLowerCase() === normalized);
  if (labelMatch) return labelMatch;
  if (normalized.includes("consult")) return "consulting_analyst";
  if (normalized.includes("insight")) return "insights_fellow";
  if (normalized.includes("community")) return "community_impact";
  if (normalized.includes("engagement") || normalized.includes("outreach")) return "engagement_outreach";
  return "general_member";
}

export function getMemberRoleSlices(members: MemberView[]) {
  return roleBreakdown(members).map(({ key, count }) => ({
    key,
    label: MEMBER_ROLE_LABELS[key],
    value: count,
    color: CHART_COLORS[MEMBER_ROLES.indexOf(key)],
  }));
}
