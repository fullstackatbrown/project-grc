import type { ClubEvent, Member, MemberId } from "@/types/dashboard";
import { clubToday } from "../clock";
import { badRequest, conflict } from "../errors";
import {
  EVENT_FIELDS,
  EVENT_READ_ONLY,
  parseAttendeeIds,
  parseAttendeeList,
  parseEvent,
  type EventQuery,
} from "../inputs/event";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import type { Draft, EventFilter } from "../repository";
import type { ServiceContext } from "./context";
import type { MemberService, MemberView } from "./members";
import { assertRefsExist, findOrThrow, orNotFound, ref } from "./refs";
import { byDateDesc, byName, toEventView, type EventView } from "./views";

const sameMembers = (a: readonly MemberId[], b: readonly MemberId[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

export function createEventService({ repo }: ServiceContext, members: MemberService) {
  const view = (event: ClubEvent): EventView => toEventView(event, clubToday());

  async function assertRefs(draft: Draft<ClubEvent>): Promise<void> {
    await assertRefsExist(
      ref("attendeeIds", repo.members, draft.attendeeIds),
      ref("engagementId", repo.engagements, draft.engagementId),
    );
  }

  /** The event's attendees as members (with their event counts), sorted by name. */
  async function attendeesOf(event: ClubEvent): Promise<MemberView[]> {
    const found = await Promise.all(event.attendeeIds.map((id) => repo.members.get(id)));
    const attendees = found.filter((member): member is Member => member !== null);
    return (await members.withEventCounts(attendees)).sort(byName);
  }

  async function findOpenEvent(id: string): Promise<ClubEvent> {
    const event = await findOrThrow(repo.events, id, "Event");
    if (event.cancelled) throw conflict(`Event "${event.name}" is cancelled, so its attendance can't change`);
    return event;
  }

  return {
    /** Events matching the filter, newest first. `status` is worked out from the date and today. */
    async list(query: EventQuery = {}): Promise<EventView[]> {
      const { status, ...rest } = query;
      const filter: EventFilter =
        status === undefined ? rest : { ...rest, cancelled: status === "cancelled" };
      const events = (await repo.events.list(filter)).map(view);
      return events.filter((event) => status === undefined || event.status === status).sort(byDateDesc);
    },

    async get(id: string): Promise<EventView> {
      return view(await findOrThrow(repo.events, id, "Event"));
    },

    /** `attendeeIds` may be sent here to set the initial list. */
    async create(body: unknown): Promise<EventView> {
      const draft = expectValid(parseEvent(expectKnownKeys(body, EVENT_FIELDS, EVENT_READ_ONLY)));
      await assertRefs(draft);
      return view(await repo.events.create(draft));
    },

    /**
     * Attendance can't be changed through PATCH (use the /attendees routes),
     * but sending back the current `attendeeIds` unchanged is fine, so GET output round-trips.
     */
    async update(id: string, body: unknown): Promise<EventView> {
      const current = await findOrThrow(repo.events, id, "Event");
      const patch = expectKnownKeys(body, EVENT_FIELDS, EVENT_READ_ONLY);
      if (patch.attendeeIds !== undefined) {
        const sent = parseAttendeeIds(patch.attendeeIds);
        if (!sent.ok || !sameMembers(sent.value, current.attendeeIds)) {
          throw badRequest(
            `attendeeIds can't be changed with PATCH. Use PUT /api/dashboard/events/${current.id}/attendees, ` +
              `or PUT/DELETE /api/dashboard/events/${current.id}/attendees/{memberId}`,
          );
        }
      }
      const draft = expectValid(parseEvent(mergePatch(current, { ...patch, attendeeIds: current.attendeeIds })));
      await assertRefs(draft);
      return view(orNotFound(await repo.events.update(current.id, draft), "Event", id));
    },

    /** Expenses linked to this event stay, with `eventId` set to null. */
    async remove(id: string): Promise<void> {
      await repo.transaction(async (tx) => {
        const event = await findOrThrow(tx.events, id, "Event");
        for (const expense of await tx.expenses.list({ eventId: event.id })) {
          await tx.expenses.update(expense.id, { ...expense, eventId: null });
        }
        await tx.events.delete(event.id);
      });
    },

    // ---- attendance ---------------------------------------------------------
    // Every attendance call returns the updated attendee list, so the
    // attendance modal can re-render (including each member's event count).

    async attendees(id: string): Promise<MemberView[]> {
      return attendeesOf(await findOrThrow(repo.events, id, "Event"));
    },

    /** Replaces the whole attendee list with `{ "memberIds": [...] }`. */
    async setAttendees(id: string, body: unknown): Promise<MemberView[]> {
      const event = await findOpenEvent(id);
      const memberIds = parseAttendeeList(body);
      await assertRefsExist(ref("memberIds", repo.members, memberIds));
      return attendeesOf(orNotFound(await repo.events.setAttendees(event.id, memberIds), "Event", id));
    },

    /** Marks one member as attending. Doing it twice changes nothing. */
    async addAttendee(id: string, memberId: string): Promise<MemberView[]> {
      const event = await findOpenEvent(id);
      const member = await findOrThrow(repo.members, memberId, "Member");
      return attendeesOf(orNotFound(await repo.events.addAttendee(event.id, member.id), "Event", id));
    },

    /** Removes one member from the attendees. Doing it twice changes nothing. */
    async removeAttendee(id: string, memberId: string): Promise<MemberView[]> {
      const event = await findOpenEvent(id);
      const member = await findOrThrow(repo.members, memberId, "Member");
      return attendeesOf(orNotFound(await repo.events.removeAttendee(event.id, member.id), "Event", id));
    },
  };
}
