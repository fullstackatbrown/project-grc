import { MEMBER_ROLES, MEMBER_ROLE_LABELS, MEMBER_STATUSES } from "@/types/dashboard";
import type { MemberBody, MemberView } from "@/app/lib/api/contract";
import { roleBreakdown } from "@/app/lib/dashboard/derive";
import { CHART_COLORS } from "../components/chartColors";
import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";
import { csvColumn, parseCsv } from "@/app/lib/csv";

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

export const memberPageApi = {
  list: () => dashboardApi.members.list(),
  create: (member: MemberBody) => dashboardApi.members.create(member),
  remove: (id: Parameters<typeof dashboardApi.members.remove>[0]) =>
    dashboardApi.members.remove(id),
};

export async function importMembersFromCsv(file: File) {
  const [headerRow, ...rows] = parseCsv(await file.text());
  if (!headerRow || rows.length === 0) {
    throw new Error("CSV must have a header row and at least one data row.");
  }

  const nameColumn = csvColumn(headerRow, "name");
  const emailColumn = csvColumn(headerRow, "email");
  if (nameColumn === -1 || emailColumn === -1) {
    throw new Error("Could not detect a member CSV. Include name and email columns.");
  }

  const roleColumn = csvColumn(headerRow, "role", "team");
  const yearColumn = csvColumn(headerRow, "class year", "year");
  const joinedColumn = csvColumn(headerRow, "joined");
  const statusColumn = csvColumn(headerRow, "status");
  let imported = 0;
  const failures: string[] = [];

  for (const [index, row] of rows.entries()) {
    const name = row[nameColumn]?.trim();
    const email = row[emailColumn]?.trim();
    if (!name || !email) continue;

    const role = memberRoleFromCsv(roleColumn === -1 ? "" : row[roleColumn] ?? "");
    const rawYear = yearColumn === -1 ? "" : row[yearColumn]?.trim();
    const classYear = rawYear ? Number(rawYear) : new Date().getFullYear();
    const rawStatus = statusColumn === -1 ? "" : row[statusColumn]?.toLowerCase();
    const memberStatus = MEMBER_STATUSES.find((status) => status === rawStatus) ?? "active";
    const body: MemberBody = {
      name,
      email,
      role,
      classYear,
      ...(joinedColumn === -1 || !row[joinedColumn] ? {} : { joinedOn: row[joinedColumn] }),
      status: memberStatus,
    };

    try {
      await memberPageApi.create(body);
      imported += 1;
    } catch (err) {
      const message = err instanceof DashboardApiError ? err.message : "Could not create member.";
      failures.push(`row ${index + 2}: ${message}`);
    }
  }

  if (imported === 0 && failures.length === 0) {
    throw new Error("No member rows with both a name and email were found.");
  }

  const columns = ["name", "email"];
  if (roleColumn !== -1) columns.push(headerRow[roleColumn].toLowerCase());
  if (yearColumn !== -1) columns.push(headerRow[yearColumn].toLowerCase());
  const failureNote = failures.length ? ` Failed rows: ${failures.join("; ")}` : "";
  return {
    imported,
    message: `Imported ${imported} member(s).\nColumns detected: ${columns.join(", ")}.${failureNote}`,
  };
}

export function sortMembers(members: MemberView[]) {
  return [...members].sort(
    (a, b) =>
      MEMBER_STATUSES.indexOf(a.status) - MEMBER_STATUSES.indexOf(b.status) ||
      a.name.localeCompare(b.name),
  );
}
