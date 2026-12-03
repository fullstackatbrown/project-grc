import type { EventId } from "@/types/dashboard";
import {
  getCompletedEvents,
  getTodayDate,
  maxEventAttendance,
} from "@/app/lib/dashboard/derive";
import type { EventView, MemberView } from "@/app/lib/api/contract";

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
