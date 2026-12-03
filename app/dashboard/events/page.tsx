"use client";

import { useCallback, useEffect, useState } from "react";

import type { EventStatus, EventType, EventId, MemberId } from "@/types/dashboard";

import { EVENT_TYPES } from "@/types/dashboard/event";
import { MEMBER_ROLE_LABELS } from "@/types/dashboard/labels";

import {
  eventStatus,
  attendanceCount,
  getTodayDate,
  getCompletedEvents,
  maxEventAttendance,
} from "@/app/lib/dashboard/derive";

import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";
import type { EventView, MemberView } from "@/app/lib/api/contract";
import Alert from "../components/Alert";
import Badge, { type BadgeTone } from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import CountBadge from "../components/CountBadge";
import EmptyState from "../components/EmptyState";
import Field, { Input, Select } from "../components/Field";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { Td, Th } from "../components/Table";
import CSVImportButton from "../components/CSVImportButton";
import { csvColumn, parseCsv } from "@/app/lib/csv";

function errorMessage(err: unknown) {
  return err instanceof DashboardApiError ? err.message : "Something went wrong, try again.";
}

export default function DashboardEventsPage() {

  const today = getTodayDate();

  const [events, setEvents] = useState<EventView[]>([]);
  const [members, setMembers] = useState<MemberView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedEventId, setSelectedEventId] = useState<EventId | null>(null);

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventView | null>(null);
  const [attendanceEventId, setAttendanceEventId] = useState<EventId | null>(null);

  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState<EventType>("general");
  const [eventCancelled, setEventCancelled] = useState(false);

  const refresh = useCallback(async () => {
    const [eventList, memberList] = await Promise.all([
      dashboardApi.events.list(),
      dashboardApi.members.list(),
    ]);
    setEvents(eventList);
    setMembers(memberList);
    return eventList;
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [eventList, memberList] = await Promise.all([
          dashboardApi.events.list(),
          dashboardApi.members.list(),
        ]);
        if (!active) return;
        setEvents(eventList);
        setMembers(memberList);
        const firstCompleted = getCompletedEvents(eventList, getTodayDate())[0];
        setSelectedEventId((current) => current ?? firstCompleted?.id ?? eventList[0]?.id ?? null);
      } catch (err) {
        if (active) setError(errorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;
  const attendanceEvent = events.find((event) => event.id === attendanceEventId) ?? null;

  const completed = getCompletedEvents(events, today);
  const maxAttendance = maxEventAttendance(completed);

  const selectedAttendees = selectedEvent
    ? selectedEvent.attendeeIds
        .map((id) => members.find((member) => member.id === id))
        .filter((member): member is MemberView => member !== undefined)
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];

  function handleAddEvent() {
    setEditingEvent(null);
    setEventName("");
    setEventDate("");
    setEventType("general");
    setEventCancelled(false);
    setShowEventModal(true);
  }

  function handleEditEvent(event: EventView) {
    setEditingEvent(event);
    setEventName(event.name);
    setEventDate(event.date);
    setEventType(event.type);
    setEventCancelled(event.cancelled);
    setShowEventModal(true);
  }

  async function handleSaveEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!eventName.trim() || !eventDate) return;

    const fields = {
      name: eventName.trim(),
      date: eventDate,
      type: eventType,
      cancelled: eventCancelled,
    };

    try {
      setError(null);
      if (editingEvent) {
        await dashboardApi.events.update(editingEvent.id, fields);
      } else {
        const created = await dashboardApi.events.create(fields);
        setSelectedEventId(created.id);
      }
      await refresh();
      setShowEventModal(false);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleImport(file: File): Promise<string> {
    const [headerRow, ...rows] = parseCsv(await file.text());
    if (!headerRow || rows.length === 0) {
      throw new Error("CSV must have a header row and at least one data row.");
    }

    const nameColumn = csvColumn(headerRow, "name", "event");
    const dateColumn = csvColumn(headerRow, "date");
    if (nameColumn === -1 || dateColumn === -1) {
      throw new Error("Could not detect an event CSV. Include name (or event) and date columns.");
    }

    const typeColumn = csvColumn(headerRow, "type");
    const statusColumn = csvColumn(headerRow, "status");
    const attendanceColumn = csvColumn(headerRow, "attendance");
    let imported = 0;
    const failures: string[] = [];

    for (const [index, row] of rows.entries()) {
      const name = row[nameColumn]?.trim();
      if (!name) continue;

      const rowNumber = index + 2;
      const rawType = (typeColumn === -1 ? "" : row[typeColumn] ?? "").toLowerCase();
      const type = EVENT_TYPES.find((option) => option === rawType) ?? "general";
      const status = (statusColumn === -1 ? "" : row[statusColumn] ?? "").toLowerCase();

      try {
        await dashboardApi.events.create({
          name,
          date: row[dateColumn] ?? "",
          type,
          cancelled: status === "cancelled",
        });
        imported += 1;
      } catch (error) {
        failures.push(`row ${rowNumber}: ${errorMessage(error)}`);
      }
    }

    if (imported === 0 && failures.length === 0) {
      throw new Error("No event rows with a name were found.");
    }

    if (imported > 0) await refresh();
    const attendanceNote =
      attendanceColumn === -1
        ? ""
        : " Attendance values were not imported because this dashboard tracks attendee identities.";
    const failureNote = failures.length ? ` Failed rows: ${failures.join("; ")}` : "";
    return `Imported ${imported} event(s).${attendanceNote}${failureNote}`;
  }

  async function handleDeleteEvent(eventId: EventId) {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setError(null);
      await dashboardApi.events.remove(eventId);

      if (selectedEventId === eventId) {
        setSelectedEventId(null);
      }

      if (attendanceEventId === eventId) {
        setAttendanceEventId(null);
      }

      await refresh();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleToggleAttendee(memberId: MemberId, checked: boolean) {
    if (!attendanceEventId) return;

    try {
      setError(null);
      if (checked) {
        await dashboardApi.events.addAttendee(attendanceEventId, memberId);
      } else {
        await dashboardApi.events.removeAttendee(attendanceEventId, memberId);
      }
      await refresh();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function capitalize(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function statusTone(status: EventStatus): BadgeTone {
    switch (status) {
      case "upcoming":
        return "muted";
      case "completed":
        return "navy";
      case "cancelled":
        return "red";
    }
  }

  function initials(name: string) {
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  if (loading) {
    return <EmptyState>Loading events…</EmptyState>;
  }

  return (
    <>
      <PageHeader
        title="Events"
        count={events.length}
        countLabel={`${events.length} events`}
        action={
          <div className="flex flex-wrap gap-2">
            <CSVImportButton onImport={handleImport} />
            <Button onClick={handleAddEvent}>Add event</Button>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Attendance by event"
          className="min-h-[326px]"
          action={<span className="text-xs text-grc-muted">Select a bar to see attendees</span>}
        >
          {completed.length === 0 ? (
            <EmptyState>No completed events yet.</EmptyState>
          ) : (
            <div className="flex h-[260px] items-end gap-2 px-5.5 pt-8 pb-16">
              {completed.map((event) => {
                const attendance = attendanceCount(event);
                const height = (attendance / maxAttendance) * 114;
                const selected = event.id === selectedEventId;

                return (
                  <button
                    key={event.id}
                    onClick={() => setSelectedEventId(event.id)}
                    aria-pressed={selected}
                    className="group flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal-dark"
                    title={`${event.name}: ${attendance} attendees`}
                  >
                    <span className="text-xs text-grc-muted tabular-nums">{attendance}</span>
                    <div
                      className={`w-full max-w-[232px] rounded-t transition-colors ${
                        selected ? "bg-grc-navy" : "bg-grc-teal group-hover:bg-grc-teal-dark"
                      }`}
                      style={{ height: `${Math.max(height, 4)}px` }}
                    />
                    <span className="w-full max-w-[120px] truncate text-center text-xs text-grc-muted">
                      {event.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card title="Attendee detail" className="min-h-[326px]">
          {selectedEvent ? (
            <div className="px-5.5 py-4">
              <h3 className="text-xl font-bold text-grc-navy">{selectedEvent.name}</h3>
              <p className="mt-1 text-xs text-grc-muted tabular-nums">
                {selectedEvent.date}, {selectedAttendees.length} members tracked
              </p>

              {selectedAttendees.length === 0 ? (
                <EmptyState>No attendees recorded for this event.</EmptyState>
              ) : (
                <ul className="mt-5 max-h-[170px] divide-y divide-grc-border overflow-y-auto">
                  {selectedAttendees.map((member) => (
                    <li key={member.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-grc-navy text-xs font-bold text-white">
                          {initials(member.name)}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{member.name}</p>
                          <p className="mt-0.5 text-xs text-grc-muted">{MEMBER_ROLE_LABELS[member.role]}</p>
                        </div>
                      </div>
                      <span aria-label={`${member.eventsAttended} events attended`}>
                        <CountBadge count={member.eventsAttended} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <EmptyState>Select an event from the chart to see its attendees.</EmptyState>
          )}
        </Card>
      </div>

      <Card title="All events" className="mt-6" action={<Button onClick={handleAddEvent}>Add event</Button>}>
        {events.length === 0 ? (
          <EmptyState>No events yet. Add one to get started.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-sm">
              <thead>
                <tr>
                  <Th>Event name</Th>
                  <Th>Date</Th>
                  <Th>Type</Th>
                  <Th>Attendance</Th>
                  <Th>Attendees</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => {
                  const status = eventStatus(event, today);
                  const attendance = attendanceCount(event);

                  return (
                    <tr
                      key={event.id}
                      onClick={() => handleEditEvent(event)}
                      className="cursor-pointer border-b border-grc-border last:border-b-0 hover:bg-grc-hover"
                    >
                      <Td className="font-bold whitespace-nowrap">{event.name}</Td>
                      <Td className="text-xs whitespace-nowrap text-grc-muted tabular-nums">{event.date}</Td>
                      <Td>
                        <Badge tone="teal">{capitalize(event.type)}</Badge>
                      </Td>
                      <Td className="tabular-nums">{attendance === 0 ? "—" : attendance}</Td>
                      <Td>
                        {status === "upcoming" ? (
                          <span className="text-xs text-grc-muted">Not held yet</span>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setAttendanceEventId(event.id);
                            }}
                          >
                            Manage attendance
                          </Button>
                        )}
                      </Td>
                      <Td>
                        <Badge tone={statusTone(status)}>{capitalize(status)}</Badge>
                      </Td>
                      <Td className="text-right">
                        <Button
                          variant="danger"
                          size="sm"
                          aria-label={`Delete ${event.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEvent(event.id);
                          }}
                        >
                          Delete
                        </Button>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showEventModal && (
        <Modal title={editingEvent ? "Edit event" : "Add event"} onClose={() => setShowEventModal(false)}>
          <form onSubmit={handleSaveEvent} className="space-y-3.5">
            <Field label="Event name" htmlFor="event-name">
              <Input
                id="event-name"
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                required
                placeholder="Fall kickoff"
                autoFocus
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Date" htmlFor="event-date">
                <Input
                  id="event-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                />
              </Field>
              <Field label="Event type" htmlFor="event-type">
                <Select
                  id="event-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as EventType)}
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {capitalize(type)}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={eventCancelled}
                onChange={(e) => setEventCancelled(e.target.checked)}
                className="size-4 accent-grc-navy"
              />
              Mark event as cancelled
            </label>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setShowEventModal(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingEvent ? "Save changes" : "Add event"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {attendanceEvent && (
        <Modal title="Manage attendance" onClose={() => setAttendanceEventId(null)}>
          <p className="-mt-3 mb-5 text-sm text-grc-muted">
            Select the members who attended <span className="font-bold text-grc-text">{attendanceEvent.name}</span>.
          </p>

          <div className="max-h-80 space-y-2 overflow-y-auto">
            {members.map((member) => (
              <label
                key={member.id}
                className="flex cursor-pointer items-center justify-between rounded-md border border-grc-border px-3 py-3 hover:bg-grc-hover"
              >
                <div>
                  <p className="text-sm font-bold">{member.name}</p>
                  <p className="text-xs text-grc-muted">{MEMBER_ROLE_LABELS[member.role]}</p>
                </div>
                <input
                  type="checkbox"
                  checked={attendanceEvent.attendeeIds.includes(member.id)}
                  onChange={(e) => handleToggleAttendee(member.id, e.target.checked)}
                  className="size-4 accent-grc-navy"
                />
              </label>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-grc-border pt-4">
            <span className="text-sm text-grc-muted tabular-nums">
              {attendanceCount(attendanceEvent)} members attending
            </span>
            <Button onClick={() => setAttendanceEventId(null)}>Done</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
