"use client";

//Imports
import { useState } from "react";

import type {
  ClubEvent,
  EventStatus,
  EventType,
  EventId,
  ISODate,
  MemberId,
  Member,
} from "@/types/dashboard";

import { EVENT_TYPES } from "@/types/dashboard/event";

import {
  eventStatus,
  attendanceCount,
  memberEventCounts,
  getTodayDate,
  getCompletedEvents,
  maxEventAttendance,
} from "@/app/lib/dashboard/derive";

import {
  fixtureEvents,
  fixtureMembers,
} from "@/app/lib/dashboard/fixtures";

//Main Function to render Events page on Internal Dashboard
export default function DashboardEventsPage() {

  // STATE
  const today = getTodayDate();

  const [events, setEvents] = useState<ClubEvent[]>([...fixtureEvents]);
  const members = fixtureMembers;

  const [selectedEventId, setSelectedEventId] = useState<EventId | null>(
    () => getCompletedEvents(fixtureEvents, today)[0]?.id ?? fixtureEvents[0]?.id ?? null
  );

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ClubEvent | null>(null);

  const [attendanceEventId, setAttendanceEventId] =
    useState<EventId | null>(null);

  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState<EventType>("general");
  const [eventCancelled, setEventCancelled] = useState(false);

  // DERIVED DATA

  const selectedEvent =
    events.find((event) => event.id === selectedEventId) ?? null;

  const attendanceEvent =
    events.find((event) => event.id === attendanceEventId) ?? null;

  const eventCounts = memberEventCounts(members, events);

  const completed = getCompletedEvents(events, today);
  const maxAttendance = maxEventAttendance(completed);

  const selectedAttendees = selectedEvent
    ? selectedEvent.attendeeIds
        .map((id) => members.find((member) => member.id === id))
        .filter((member): member is Member => member !== undefined)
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

  function handleEditEvent(event: ClubEvent) {
    setEditingEvent(event);
    setEventName(event.name);
    setEventDate(event.date);
    setEventType(event.type);
    setEventCancelled(event.cancelled);
    setShowEventModal(true);
  }

  function handleSaveEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!eventName.trim() || !eventDate) return;

    if (editingEvent) {
      setEvents((currentEvents) =>
        currentEvents.map((event) =>
          event.id === editingEvent.id
            ? {
                ...event,
                name: eventName.trim(),
                date: eventDate as ISODate,
                type: eventType,
                cancelled: eventCancelled,
              }
            : event
        )
      );
    } else {
      const newEvent: ClubEvent = {
        id: crypto.randomUUID() as EventId,
        name: eventName.trim(),
        date: eventDate as ISODate,
        type: eventType,
        attendeeIds: [],
        engagementId: null,
        cancelled: eventCancelled,
      };

      setEvents((currentEvents) => [...currentEvents, newEvent]);
      setSelectedEventId(newEvent.id);
    }

    setShowEventModal(false);
  }

  function handleDeleteEvent(eventId: EventId) {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setEvents((currentEvents) =>
      currentEvents.filter((event) => event.id !== eventId)
    );

    if (selectedEventId === eventId) {
      setSelectedEventId(null);
    }

    if (attendanceEventId === eventId) {
      setAttendanceEventId(null);
    }
  }

  // ATTENDANCE HANDLER
  function handleToggleAttendee(memberId: MemberId, checked: boolean) {
    if (!attendanceEventId) return;

    setEvents((currentEvents) =>
      currentEvents.map((event) => {
        if (event.id !== attendanceEventId) return event;

        const attendeeIds = checked
          ? [...event.attendeeIds, memberId]
          : event.attendeeIds.filter((id) => id !== memberId);

        return { ...event, attendeeIds };
      })
    );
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

  // PAGE FORMATTING
  return (
    <div className="min-h-full space-y-8 bg-[#F1F3F6]">

      <div className="flex items-center gap-4">
        <h1 className="font-serif text-3xl text-[#1B3A6B]">
          Events
        </h1>

        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-[#29B5C1] px-3 text-sm font-semibold text-white">
          {events.length}
        </span>
      </div>


      {/* Attendance chart and details abt attendees */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Attendance by event */}
        <section className="min-h-[326px] overflow-hidden rounded-xl border border-[#E1E5EC] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5E9EF] px-6 py-5">
            <h2 className="text-base font-semibold text-[#202938]">
              Attendance by Event
            </h2>
            <span className="text-xs font-mono text-[#8994AA]">
              click a bar to view attendees
            </span>
          </div>

          {/* Chart */}
          {completed.length === 0 ? (
            <p className="py-20 text-center text-sm text-[#8994AA]">
              No completed events yet.
            </p>
          ) : (
            <div className="flex h-[260px] items-end gap-2 px-6 pb-16 pt-8">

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
                    <span className="text-xs text-[#8994AA]">
                      {attendance}
                    </span>

                    <div
                      className="w-full max-w-[232px] rounded-t-[4px] bg-[#61BEC7] transition hover:bg-[#36AEBB]"
                      style={{
                        height: `${Math.max(height, 4)}px`,
                      }}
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
          <div className="border-b border-[#E5E9EF] px-6 py-5">
            <h2 className="text-base font-semibold text-[#202938]">
              Attendee Detail
            </h2>
          </div>

          {/* Details abt selected event */}
          <div className="px-6 py-5">

            {selectedEvent ? (
              <>
                <h3 className="font-serif text-xl text-[#1B3A6B]">
                  {selectedEvent.name}
                </h3>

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
                      <div
                        key={member.id}
                        className="flex items-center justify-between py-3"
                      >

                        <div className="flex items-center gap-3">

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#29B5C1] text-xs font-semibold text-white">
                            {initials(member.name)}
                          </div>

                          <div>
                            <p className="text-sm font-medium text-[#202938]">
                              {member.name}
                            </p>

                            <p className="mt-0.5 text-xs text-[#8994AA]">
                              {member.role}
                            </p>
                          </div>

                        </div>

                        <span className="flex h-7 min-w-8 items-center justify-center rounded-full bg-[#29B5C1] px-2 text-xs font-semibold text-white">
                          {eventCounts.get(member.id) ?? 0}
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

      <section className="overflow-hidden rounded-xl border border-[#E1E5EC] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E9EF] px-6 py-5">

          <h2 className="text-base font-semibold text-[#202938]">
            All Events
          </h2>

          <button
            onClick={handleAddEvent}
            className="rounded-md bg-[#29B5C1] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#20A5B1]"
          >
            + Add Event
          </button>

        </div>


        {/* Table */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left text-sm">

            <thead className="bg-[#F4F6F9] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8290A8]">
              <tr>
                <th className="px-6 py-4">Event Name</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Attendance</th>
                <th className="px-6 py-4">Attendees</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center text-[#C0392B]">
                  Delete
                </th>
              </tr>
            </thead>


            <tbody className="divide-y divide-[#E8EBF0]">

              {[...events].reverse().map((event) => {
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
                        <span className="text-sm text-[#8994AA]">
                          upcoming
                        </span>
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
                      <span
                        className={`rounded px-3 py-1.5 font-mono text-xs font-semibold ${statusStyle(status)}`}
                      >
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
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-[#8994AA]"
                  >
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
                  onChange={(e) =>
                    setEventType(e.target.value as EventType)
                  }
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
                const isAttending =
                  attendanceEvent.attendeeIds.includes(member.id);

                return (
                  <label
                    key={member.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 px-3 py-3 hover:bg-gray-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {member.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {member.role}
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={isAttending}
                      onChange={(e) =>
                        handleToggleAttendee(member.id, e.target.checked)
                      }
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

    </div>
  );
}
