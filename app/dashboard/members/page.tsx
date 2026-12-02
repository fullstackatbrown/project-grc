"use client";

import { useCallback, useEffect, useState } from "react";
import { MEMBER_ROLES, MEMBER_ROLE_LABELS, MEMBER_STATUSES } from "@/types/dashboard";
import { roleBreakdown } from "@/app/lib/dashboard/derive";
import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";
import type { MemberBody, MemberView } from "@/app/lib/api/contract";
import CSVImportButton from "../components/CSVImportButton";
import { csvColumn, parseCsv } from "@/app/lib/csv";

const colors = ["#1B3A6B", "#2BB5C0", "#5B7DB1", "#C0392B", "#8E9AAF", "#7FB3D5", "#1F2937"];

function memberRoleFromCsv(value: string): MemberBody["role"] {
  const normalized = value.trim().toLowerCase();
  const key = normalized.replace(/&/g, "and").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const keyMatch = MEMBER_ROLES.find((role) => role === key);
  if (keyMatch) return keyMatch;

  const labelMatch = MEMBER_ROLES.find(
    (role) => MEMBER_ROLE_LABELS[role].toLowerCase() === normalized,
  );
  if (labelMatch) return labelMatch;
  if (normalized.includes("consult")) return "consulting_analyst";
  if (normalized.includes("insight")) return "insights_fellow";
  if (normalized.includes("community")) return "community_impact";
  if (normalized.includes("engagement") || normalized.includes("outreach")) {
    return "engagement_outreach";
  }
  return "general_member";
}

export default function DashboardMembersPage() {
  const [members, setMembers] = useState<MemberView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const memberList = await dashboardApi.members.list();
    setMembers(memberList);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const memberList = await dashboardApi.members.list();
        if (active) setMembers(memberList);
      } catch (err) {
        if (active) {
          setError(err instanceof DashboardApiError ? err.message : "Could not load members.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleImport(file: File): Promise<string> {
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

      const rawRole = roleColumn === -1 ? "" : row[roleColumn] ?? "";
      const role = memberRoleFromCsv(rawRole);
      const rawYear = yearColumn === -1 ? "" : row[yearColumn]?.trim();
      const classYear = rawYear ? Number(rawYear) : new Date().getFullYear();
      const rawStatus = statusColumn === -1 ? "" : row[statusColumn]?.toLowerCase();
      const memberStatus = MEMBER_STATUSES.find((status) => status === rawStatus) ?? "active";
      const body: MemberBody = {
        name,
        email,
        role,
        classYear,
        ...(joinedColumn === -1 || !row[joinedColumn]
          ? {}
          : { joinedOn: row[joinedColumn] }),
        status: memberStatus,
      };

      try {
        await dashboardApi.members.create(body);
        imported += 1;
      } catch (err) {
        const message = err instanceof DashboardApiError ? err.message : "Could not create member.";
        failures.push(`row ${index + 2}: ${message}`);
      }
    }

    if (imported === 0 && failures.length === 0) {
      throw new Error("No member rows with both a name and email were found.");
    }
    if (imported > 0) await refresh();
    const columns = ["name", "email"];
    if (roleColumn !== -1) columns.push(headerRow[roleColumn].toLowerCase());
    if (yearColumn !== -1) columns.push(headerRow[yearColumn].toLowerCase());
    const failureNote = failures.length ? ` Failed rows: ${failures.join("; ")}` : "";
    return `Imported ${imported} member(s).\nColumns detected: ${columns.join(", ")}.${failureNote}`;
  }

  const breakdown = roleBreakdown(members).map(({ key, count }, i) => ({
    role: MEMBER_ROLE_LABELS[key],
    count,
    color: colors[i % colors.length],
  }));

  const gradient = breakdown
    .map(({ count, color }, i) => {
      const before = breakdown.slice(0, i).reduce((sum, b) => sum + b.count, 0);
      const start = (before / members.length) * 360;
      const end = ((before + count) / members.length) * 360;
      return `${color} ${start}deg ${end}deg`;
    })
    .join(", ");

  if (loading) {
    return <p className="py-20 text-center text-sm text-[#8994AA]">Loading members...</p>;
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="font-serif text-2xl text-[#1B3A6B]">Members</h1>
        <span className="rounded-full bg-[#2BB5C0] px-2 py-0.5 text-xs font-semibold text-white">
          {members.length}
        </span>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <section className="mb-6 overflow-hidden rounded-xl border border-grc-border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5.5 py-4">
          <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
            Member Roster
          </h2>
          <div className="flex flex-wrap gap-2">
            <CSVImportButton onImport={handleImport} />
            <button
              type="button"
              className="rounded bg-[#2BB5C0] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              + Add Member
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-gray-400">
                <th className="px-5.5 py-3 font-medium">Name</th>
                <th className="px-5.5 py-3 font-medium">Role / Team</th>
                <th className="px-5.5 py-3 font-medium">Email</th>
                <th className="px-5.5 py-3 font-medium">Year</th>
                <th className="px-5.5 py-3 font-medium">Events</th>
                <th className="px-5.5 py-3 font-medium text-red-400 text-right">Delete</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const events = m.eventsAttended;
                return (
                <tr key={m.id} className="border-t border-gray-100">
                  <td className="px-5.5 py-3 text-gray-800">{m.name}</td>
                  <td className="px-5.5 py-3">
                    <span className="rounded bg-[#2BB5C0]/10 px-2 py-1 text-xs text-[#1f8f98]">
                      {MEMBER_ROLE_LABELS[m.role]}
                    </span>
                  </td>
                  <td className="px-5.5 py-3 text-gray-500">{m.email}</td>
                  <td className="px-5.5 py-3 text-gray-400">{m.classYear}</td>
                  <td className="px-5.5 py-3">
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[10px] ${
                        events > 0 ? "bg-[#2BB5C0] text-white" : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {events}
                    </span>
                  </td>
                  <td className="px-5.5 py-3 text-right">
                    <button
                      type="button"
                      className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs text-red-500 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-grc-border bg-white shadow-sm">
        <div className="flex items-center border-b border-gray-100 px-5.5 py-4">
          <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
            Role Breakdown
          </h2>
        </div>

        <div className="flex flex-col items-center gap-8 p-5.5 sm:flex-row sm:justify-center">
          <div
            className="grid size-32 place-items-center rounded-full"
            style={{ background: gradient ? `conic-gradient(${gradient})` : "#e5e7eb" }}
          >
            <div className="grid size-20 place-items-center rounded-full bg-white font-serif text-xl text-[#1B3A6B]">
              {members.length}
            </div>
          </div>

          <ul className="space-y-1 text-xs">
            {breakdown.map(({ role, count, color }) => (
              <li key={role} className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: color }} />
                <span className="w-40 text-gray-700">{role}</span>
                <span className="text-gray-400">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}