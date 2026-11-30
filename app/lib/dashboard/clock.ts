import type { ISODate } from "@/types/dashboard";

export const CLUB_TIME_ZONE = "America/New_York";

const clubDateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: CLUB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The club's calendar date at a given moment. */
export function clubDateOf(instant: Date): ISODate {
  const parts = Object.fromEntries(clubDateFormat.formatToParts(instant).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}` as ISODate;
}

export type Clock = () => ISODate;

export const clubToday: Clock = () => clubDateOf(new Date());
