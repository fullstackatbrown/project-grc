"use client";

// Imports
import { useCallback, useEffect, useState } from "react";

import type { EventStatus, EventType, EventId, MemberId } from "@/types/dashboard";

import { EVENT_TYPES } from "@/types/dashboard/event";

import {
  eventStatus,
  attendanceCount,
  getTodayDate,
  getCompletedEvents,
  maxEventAttendance,
} from "@/app/lib/dashboard/derive";

import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";
import type { EventView, MemberView } from "@/app/lib/api/contract";
import CSVImportButton from "../components/CSVImportButton";
import { csvColumn, parseCsv } from "@/app/lib/csv";

function errorMessage(err: unknown) {
  return err instanceof DashboardApiError ? err.message : "Something went wrong, try again.";
}

// Main Function to render Events page on Internal Dashboard
export default function DashboardEventsPage() {

  // STATE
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

  // DATA LOADING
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

  // DERIVED DATA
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

  // EVENT HANDLERS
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

  // ATTENDANCE HANDLER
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

  // DISPLAY HELPER FUNCTIONS
  function formatEventType(type: EventType) {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  function statusStyle(status: EventStatus) {
    switch (status) {
      case "upcoming":
        return "bg-[#F0F1F4] text-[#8994A8]";
      case "completed":
        return "bg-[#EDF0F5] text-[#385987]";
      case "cancelled":
        return "bg-[#FCEDEC] text-[#C0392B]";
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
    return <p className="py-20 text-center text-sm text-[#8994AA]">Loading events...</p>;
  }

  // PAGE FORMATTING
  return (
    <>

      <div className="mb-6 flex items-center gap-3">
        <h1 className="font-serif text-2xl text-[#1B3A6B]">Events</h1>
        <span className="rounded-full bg-[#2BB5C0] px-2 py-0.5 text-xs font-semibold text-white">
          {events.length}
        </span>
      </div>

      {error && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-[#F2C2BE] bg-[#FDF1F0] px-4 py-3 text-sm text-[#D94336]">
          <span>{error}</span>
          <button onClick={() => setError(null)} aria-label="Dismiss error" className="text-lg leading-none">
            &times;
          </button>
        </div>
      )}

      {/* Attendance chart and details abt attendees */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Attendance by event */}
        <section className="min-h-[326px] overflow-hidden rounded-xl border border-[#E1E5EC] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] px-5.5 py-4">
            <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
              Attendance by Event
            </h2>
            <span className="text-xs font-mono text-[#8994AA]">click a bar to view attendees</span>
          </div>

          {/* Chart */}
          {completed.length === 0 ? (
            <p className="py-20 text-center text-sm text-[#8994AA]">
              No completed events yet.
            </p>
          ) : (
            <div className="flex h-[260px] items-end gap-2 px-5.5 pb-16 pt-8">
              {completed.map((event) => {
                const attendance = attendanceCount(event);
                const height = (attendance / maxAttendance) * 114;

                return (
                  <button
                    key={event.id}
                    onClick={() => setSelectedEventId(event.id)}
                    className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                    title={`${event.name}: ${attendance} attendees`}
                  >
                    <span className="text-xs text-[#8994AA]">{attendance}</span>

                    <div
                      className="w-full max-w-[232px] rounded-t-[4px] bg-[#61BEC7] transition hover:bg-[#36AEBB]"
                      style={{ height: `${Math.max(height, 4)}px` }}
                    />

                    <span className="w-full max-w-[120px] truncate text-center font-mono text-[11px] text-[#8994AA]">
                      {event.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Attendees Details */}
        <section className="min-h-[326px] overflow-hidden rounded-xl border border-[#E1E5EC] bg-white shadow-sm">
          <div className="flex items-center border-b border-[#E5E9EF] px-5.5 py-4">
            <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
              Attendee Detail
            </h2>
          </div>

          {/* Details abt selected event */}
          <div className="px-5.5 py-4">
            {selectedEvent ? (
              <>
                <h3 className="font-serif text-xl text-[#1B3A6B]">{selectedEvent.name}</h3>

                <p className="mt-2 font-mono text-xs text-[#8994AA]">
                  {selectedEvent.date}
                  <span className="mx-3">·</span>
                  {selectedAttendees.length} members tracked
                </p>

                {/* List of Attendees */}
                {selectedAttendees.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#8994AA]">
                    No attendees recorded for this event.
                  </p>
                ) : (
                  <div className="mt-5 max-h-[170px] divide-y divide-[#E8EBF0] overflow-y-auto">
                    {selectedAttendees.map((member) => (
                      <div key={member.id} className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#29B5C1] text-xs font-semibold text-white">
                            {initials(member.name)}
                          </div>

                          <div>
                            <p className="text-sm font-medium text-[#202938]">{member.name}</p>
                            <p className="mt-0.5 text-xs text-[#8994AA]">{member.role}</p>
                          </div>
                        </div>

                        <span className="flex h-7 min-w-8 items-center justify-center rounded-full bg-[#29B5C1] px-2 text-xs font-semibold text-white">
                          {member.eventsAttended}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="py-16 text-center text-sm text-[#8994AA]">
                Select an event from the chart to view its attendees.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Table for All Events */}
      <section className="mt-6 overflow-hidden rounded-xl border border-[#E1E5EC] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E9EF] px-5.5 py-4">
          <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
            All Events
          </h2>

          <div className="flex flex-wrap gap-2">
            <CSVImportButton onImport={handleImport} />
            <button
              onClick={handleAddEvent}
              className="rounded-md bg-[#29B5C1] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#20A5B1]"
            >
              + Add Event
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#F4F6F9] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8290A8]">
              <tr>
                <th className="px-5.5 py-4">Event Name</th>
                <th className="px-5.5 py-4">Date</th>
                <th className="px-5.5 py-4">Type</th>
                <th className="px-5.5 py-4">Attendance</th>
                <th className="px-5.5 py-4">Attendees</th>
                <th className="px-5.5 py-4">Status</th>
                <th className="px-5.5 py-4 text-center text-[#C0392B]">Delete</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E8EBF0]">
              {events.map((event) => {
                const status = eventStatus(event, today);
                const attendance = attendanceCount(event);

                return (
                  <tr
                    key={event.id}
                    onClick={() => handleEditEvent(event)}
                    className="cursor-pointer transition hover:bg-[#F8F9FB]"
                  >
                    <td className="whitespace-nowrap px-6 py-5 font-semibold text-[#202938]">
                      {event.name}
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 font-mono text-sm text-[#8994AA]">
                      {event.date}
                    </td>

                    <td className="px-6 py-5">
                      <span className="rounded border border-[#C8E9ED] bg-[#E8F6F7] px-2.5 py-1 font-mono text-xs text-[#3198A5]">
                        {formatEventType(event.type)}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-[#303B4B]">
                      {attendance === 0 ? "—" : attendance}
                    </td>

                    <td className="px-6 py-5">
                      {status === "upcoming" ? (
                        <span className="text-sm text-[#8994AA]">upcoming</span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setAttendanceEventId(event.id);
                          }}
                          className="rounded border border-[#D6DCE5] bg-[#F7F8FA] px-2 py-1 text-sm text-[#303B4B] transition hover:bg-[#E9EDF3]"
                        >
                          {attendance} tracked →
                        </button>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <span className={`rounded px-3 py-1.5 font-mono text-xs font-semibold ${statusStyle(status)}`}>
                        {status}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEvent(event.id);
                        }}
                        className="rounded-md border border-[#F2C2BE] bg-[#FDF1F0] px-3 py-1 text-sm font-semibold text-[#D94336] transition hover:bg-[#FBE2DF]"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}

              {events.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-[#8994AA]">
                    No events have been added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add/edit events */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#1B3A6B]">
                {editingEvent ? "Edit Event" : "Add Event"}
              </h2>

              <button
                onClick={() => setShowEventModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Event Name
                </label>

                <input
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#29B5C1] focus:ring-1 focus:ring-[#29B5C1]"
                  placeholder="Enter event name"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Date
                </label>

                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#29B5C1] focus:ring-1 focus:ring-[#29B5C1]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Event Type
                </label>

                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as EventType)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#29B5C1] focus:ring-1 focus:ring-[#29B5C1]"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {formatEventType(type)}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={eventCancelled}
                  onChange={(e) => setEventCancelled(e.target.checked)}
                  className="h-4 w-4 accent-[#29B5C1]"
                />
                Mark event as cancelled
              </label>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#29B5C1] px-5 py-2 text-sm font-medium text-white hover:bg-[#20A5B1]"
                >
                  {editingEvent ? "Save Changes" : "Add Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendance management */}
      {attendanceEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#1B3A6B]">
                Manage Attendance
              </h2>

              <button
                onClick={() => setAttendanceEventId(null)}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <p className="mb-5 text-sm text-gray-500">
              Select the members who attended{" "}
              <span className="font-medium text-gray-700">
                {attendanceEvent.name}
              </span>.
            </p>

            <div className="max-h-80 space-y-2 overflow-y-auto">
              {members.map((member) => {
                const isAttending = attendanceEvent.attendeeIds.includes(member.id);

                return (
                  <label
                    key={member.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 px-3 py-3 hover:bg-gray-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.role}</p>
                    </div>

                    <input
                      type="checkbox"
                      checked={isAttending}
                      onChange={(e) => handleToggleAttendee(member.id, e.target.checked)}
                      className="h-4 w-4 accent-[#29B5C1]"
                    />
                  </label>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
              <span className="text-sm text-gray-500">
                {attendanceCount(attendanceEvent)} members attending
              </span>

              <button
                onClick={() => setAttendanceEventId(null)}
                className="rounded-lg bg-[#29B5C1] px-5 py-2 text-sm font-medium text-white hover:bg-[#20A5B1]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}