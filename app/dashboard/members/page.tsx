"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { MEMBER_ROLES, MEMBER_ROLE_LABELS, MEMBER_STATUSES } from "@/types/dashboard";
import { DashboardApiError } from "@/app/lib/api/client";
import type { MemberView } from "@/app/lib/api/contract";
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
import { Td, Th } from "../components/Table";
import {
  EMPTY_MEMBER_FORM,
  getMemberRoleSlices,
  importMembersFromCsv,
  memberPageApi,
  sortMembers,
  type MemberForm,
} from "./data";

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
    const memberList = await memberPageApi.list();
    setMembers(memberList);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const memberList = await memberPageApi.list();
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
    const result = await importMembersFromCsv(file);
    if (result.imported > 0) await refresh();
    return result.message;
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
      await memberPageApi.create({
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
      await memberPageApi.remove(member.id);
      setMembers((current) => current.filter((item) => item.id !== member.id));
    } catch (err) {
      setError(apiErrorText(err, "Could not delete member."));
    }
  }

  const slices = getMemberRoleSlices(members);
  const sortedMembers = sortMembers(members);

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
                {sortedMembers.map((member) => (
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
