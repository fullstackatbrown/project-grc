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

type MemberForm = {
  name: string;
  email: string;
  role: MemberBody["role"];
  /** Kept as text so the input can be empty while typing. */
  classYear: string;
  status: NonNullable<MemberBody["status"]>;
};

const EMPTY_MEMBER_FORM: MemberForm = { name: "", email: "", role: "general_member", classYear: "", status: "active" };

const LABEL = "mb-1 block text-sm font-medium text-gray-700";
const FIELD =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#2BB5C0] focus:ring-1 focus:ring-[#2BB5C0]";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function apiErrorText(err: unknown, fallback: string): string {
  if (!(err instanceof DashboardApiError)) return fallback;
  return err.fields ? Object.values(err.fields).join(". ") : err.message;
}

export default function DashboardMembersPage() {
  const [members, setMembers] = useState<MemberView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState<MemberForm>(EMPTY_MEMBER_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  function updateForm<K extends keyof MemberForm>(key: K, value: MemberForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleOpenAdd() {
    setForm(EMPTY_MEMBER_FORM);
    setFormError(null);
    setShowAddModal(true);
  }

  async function handleAddMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await dashboardApi.members.create({
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        classYear: Number(form.classYear),
        status: form.status,
      });
      await refresh();
      setShowAddModal(false);
    } catch (err) {
      setFormError(apiErrorText(err, "Could not add member."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(member: MemberView) {
    if (!window.confirm(`Delete ${member.name}? They will also be removed from every event's attendee list.`)) {
      return;
    }
    try {
      setError(null);
      await dashboardApi.members.remove(member.id);
      await refresh();
    } catch (err) {
      setError(apiErrorText(err, "Could not delete member."));
    }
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
              onClick={handleOpenAdd}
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
                      onClick={() => handleDelete(m)}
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

      {/* Add member (same layout as the Events page's Add Event modal) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#1B3A6B]">Add Member</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label htmlFor="member-name" className={LABEL}>
                  Name
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                  required
                  className={FIELD}
                  placeholder="Full name"
                />
              </div>

              <div>
                <label htmlFor="member-email" className={LABEL}>
                  Email
                </label>
                <input
                  id="member-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                  required
                  className={FIELD}
                  placeholder="name@brown.edu"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="member-role" className={LABEL}>
                    Role / Team
                  </label>
                  <select
                    id="member-role"
                    value={form.role}
                    onChange={(e) => updateForm("role", e.target.value as MemberForm["role"])}
                    className={FIELD}
                  >
                    {MEMBER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {MEMBER_ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="member-year" className={LABEL}>
                    Class Year
                  </label>
                  <input
                    id="member-year"
                    type="number"
                    min={1950}
                    max={2100}
                    value={form.classYear}
                    onChange={(e) => updateForm("classYear", e.target.value)}
                    required
                    className={FIELD}
                    placeholder="2028"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="member-status" className={LABEL}>
                  Status
                </label>
                <select
                  id="member-status"
                  value={form.status}
                  onChange={(e) => updateForm("status", e.target.value as MemberForm["status"])}
                  className={FIELD}
                >
                  {MEMBER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {capitalize(status)}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#2BB5C0] px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? "Adding..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}