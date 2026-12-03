"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { MEMBER_ROLES, MEMBER_ROLE_LABELS, MEMBER_STATUSES } from "@/types/dashboard";
import { roleBreakdown } from "@/app/lib/dashboard/derive";
import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";
import type { MemberBody, MemberView } from "@/app/lib/api/contract";
import Alert from "../components/Alert";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import CSVImportButton from "../components/CSVImportButton";
import EmptyState from "../components/EmptyState";
import Field, { Input, Select } from "../components/Field";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import PieChart from "../components/PieChart";
import { CHART_COLORS } from "../components/chartColors";
import { csvColumn, parseCsv } from "@/app/lib/csv";
import { Td, Th } from "../components/Table";

function memberRoleFromCsv(value: string): MemberBody["role"] {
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

type MemberForm = {
  name: string;
  email: string;
  role: MemberBody["role"];
  classYear: string;
  status: NonNullable<MemberBody["status"]>;
};

const EMPTY_MEMBER_FORM: MemberForm = {
  name: "",
  email: "",
  role: "general_member",
  classYear: "",
  status: "active",
};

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

  async function handleAddMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

  const slices = roleBreakdown(members).map(({ key, count }) => ({
    key,
    label: MEMBER_ROLE_LABELS[key],
    value: count,
    color: CHART_COLORS[MEMBER_ROLES.indexOf(key)],
  }));

  if (loading) return <EmptyState>Loading members...</EmptyState>;

  return (
    <>
      <PageHeader
        title="Members"
        count={members.length}
        countLabel={`${members.length} members`}
        action={
          <div className="flex flex-wrap gap-2">
            <CSVImportButton onImport={handleImport} />
            <Button onClick={handleOpenAdd}>Add member</Button>
          </div>
        }
      />

      {error && (
        <Alert
          action={
            <Button variant="danger" size="sm" onClick={() => setError(null)}>
              Dismiss
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <div className="mb-6">
        <Card title="Members by role">
          {slices.length === 0 ? (
            <EmptyState>No members yet.</EmptyState>
          ) : (
            <PieChart slices={slices} ariaLabel="Members by role" showShare={false} />
          )}
        </Card>
      </div>

      <Card title="Member roster">
        {members.length === 0 ? (
          <EmptyState>No members yet. Add one to get started.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Role or team</Th>
                  <Th>Email</Th>
                  <Th>Year</Th>
                  <Th>Status</Th>
                  <Th>Events</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-b border-grc-border last:border-b-0 hover:bg-grc-hover">
                    <Td className="font-bold">{member.name}</Td>
                    <Td>
                      <Badge tone="teal">{MEMBER_ROLE_LABELS[member.role]}</Badge>
                    </Td>
                    <Td className="text-grc-muted">{member.email}</Td>
                    <Td className="text-grc-muted tabular-nums">{member.classYear}</Td>
                    <Td className="text-grc-muted">{capitalize(member.status)}</Td>
                    <Td className="font-bold tabular-nums">{member.eventsAttended}</Td>
                    <Td className="text-right">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => void handleDelete(member)}
                        aria-label={`Delete ${member.name}`}
                      >
                        Delete
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showAddModal && (
        <Modal title="Add member" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleAddMember} className="space-y-3.5">
            <Field label="Name" htmlFor="member-name">
              <Input
                id="member-name"
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                required
                placeholder="Full name"
                autoFocus
              />
            </Field>
            <Field label="Email" htmlFor="member-email">
              <Input
                id="member-email"
                type="email"
                value={form.email}
                onChange={(event) => updateForm("email", event.target.value)}
                required
                placeholder="name@brown.edu"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Role / team" htmlFor="member-role">
                <Select
                  id="member-role"
                  value={form.role}
                  onChange={(event) => updateForm("role", event.target.value as MemberForm["role"])}
                >
                  {MEMBER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {MEMBER_ROLE_LABELS[role]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Class year" htmlFor="member-year">
                <Input
                  id="member-year"
                  type="number"
                  min={1950}
                  max={2100}
                  value={form.classYear}
                  onChange={(event) => updateForm("classYear", event.target.value)}
                  required
                  placeholder="2028"
                />
              </Field>
            </div>
            <Field label="Status" htmlFor="member-status">
              <Select
                id="member-status"
                value={form.status}
                onChange={(event) => updateForm("status", event.target.value as MemberForm["status"])}
              >
                {MEMBER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {capitalize(status)}
                  </option>
                ))}
              </Select>
            </Field>
            {formError && (
              <p role="alert" className="rounded border border-grc-red/30 bg-grc-red-tint px-3 py-2 text-sm text-grc-red">
                {formError}
              </p>
            )}
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Adding..." : "Add member"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
