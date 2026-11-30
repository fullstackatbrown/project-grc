import type { ClubEvent, EventStatus, ISODate } from "@/types/dashboard";
import { attendanceCount, eventStatus } from "../derive";

export type EventView = ClubEvent & {
  /** upcoming | completed | cancelled, from the date and the club's today. */
  readonly status: EventStatus;
  /** Number of member attendees. */
  readonly attendance: number;
};

export function toEventView(event: ClubEvent, today: ISODate): EventView {
  return { ...event, status: eventStatus(event, today), attendance: attendanceCount(event) };
}

export const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

/** Newest first. */
export const byDateDesc = (a: { date: ISODate }, b: { date: ISODate }) => b.date.localeCompare(a.date);
