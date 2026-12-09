import type { EventId } from "@/types/dashboard";
import { EVENT_TYPES } from "@/types/dashboard/event";
import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";
import {
  getCompletedEvents,
  getTodayDate,
  maxEventAttendance,
} from "@/app/lib/dashboard/derive";
import type { EventView, MemberView } from "@/app/lib/api/contract";
import { csvColumn, parseCsv } from "@/app/lib/csv";

function importErrorMessage(err: unknown) {
  return err instanceof DashboardApiError ? err.message : "Something went wrong, try again.";
}

type EventPageDataInput = {
  events: EventView[];
  members: MemberView[];
  selectedEventId: EventId | null;
  attendanceEventId: EventId | null;
};

export function getEventPageData({
  events,
  members,
  selectedEventId,
  attendanceEventId,
}: EventPageDataInput) {
  const today = getTodayDate();
  const completed = getCompletedEvents(events, today);
  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;

  return {
    today,
    completed,
    maxAttendance: maxEventAttendance(completed),
    selectedEvent,
    attendanceEvent: events.find((event) => event.id === attendanceEventId) ?? null,
    selectedAttendees: selectedEvent
      ? selectedEvent.attendeeIds
          .map((id) => members.find((member) => member.id === id))
          .filter((member): member is MemberView => member !== undefined)
          .sort((a, b) => a.name.localeCompare(b.name))
      : [],
  };
}

export function getInitialSelectedEventId(events: EventView[]) {
  const firstCompleted = getCompletedEvents(events, getTodayDate())[0];
  return firstCompleted?.id ?? events[0]?.id ?? null;
}

export const eventPageApi = {
  listEvents: () => dashboardApi.events.list(),
  listMembers: () => dashboardApi.members.list(),
  createEvent: (fields: Parameters<typeof dashboardApi.events.create>[0]) =>
    dashboardApi.events.create(fields),
  updateEvent: (id: Parameters<typeof dashboardApi.events.update>[0], fields: Parameters<typeof dashboardApi.events.update>[1]) =>
    dashboardApi.events.update(id, fields),
  deleteEvent: (id: Parameters<typeof dashboardApi.events.remove>[0]) =>
    dashboardApi.events.remove(id),
  addAttendee: (eventId: Parameters<typeof dashboardApi.events.addAttendee>[0], memberId: Parameters<typeof dashboardApi.events.addAttendee>[1]) =>
    dashboardApi.events.addAttendee(eventId, memberId),
  removeAttendee: (eventId: Parameters<typeof dashboardApi.events.removeAttendee>[0], memberId: Parameters<typeof dashboardApi.events.removeAttendee>[1]) =>
    dashboardApi.events.removeAttendee(eventId, memberId),
};

export async function importEventsFromCsv(file: File) {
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
      await eventPageApi.createEvent({
        name,
        date: row[dateColumn] ?? "",
        type,
        cancelled: status === "cancelled",
      });
      imported += 1;
    } catch (error) {
      failures.push(`row ${rowNumber}: ${importErrorMessage(error)}`);
    }
  }

  if (imported === 0 && failures.length === 0) {
    throw new Error("No event rows with a name were found.");
  }

  const attendanceNote =
    attendanceColumn === -1
      ? ""
      : " Attendance values were not imported because this dashboard tracks attendee identities.";
  const failureNote = failures.length ? ` Failed rows: ${failures.join("; ")}` : "";
  return {
    imported,
    message: `Imported ${imported} event(s).${attendanceNote}${failureNote}`,
  };
}
