import type { EngagementId, EventId, ISODate, MemberId } from "./primitives";

export const EVENT_TYPES = ["general", "client", "recruiting", "internal", "social"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type ClubEvent = {
  readonly id: EventId;
  readonly name: string;
  readonly date: ISODate;
  readonly type: EventType;
  readonly attendeeIds: readonly MemberId[];
  readonly engagementId: EngagementId | null;
  readonly cancelled: boolean;
};

export type EventStatus = "upcoming" | "completed" | "cancelled";
