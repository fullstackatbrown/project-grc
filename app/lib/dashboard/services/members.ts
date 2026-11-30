import { parseMemberId, type Email, type Member, type MemberId } from "@/types/dashboard";
import { clubToday } from "../clock";
import { memberEventCounts } from "../derive";
import { conflict, notFound } from "../errors";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import { MEMBER_FIELDS, MEMBER_READ_ONLY, parseMember } from "../inputs/member";
import type { MemberFilter } from "../repository";
import type { ServiceContext } from "./context";
import { byDateDesc, byName, toEventView, type EventView } from "./views";

export type MemberView = Member & {
  /** Non-cancelled events this member attended (past and upcoming). */
  readonly eventsAttended: number;
};

export function createMemberService({ repo }: ServiceContext) {
  async function withEventCounts(members: readonly Member[]): Promise<MemberView[]> {
    const events = await repo.events.list({ cancelled: false });
    const counts = memberEventCounts(members, events);
    return members.map((member) => ({ ...member, eventsAttended: counts.get(member.id) ?? 0 }));
  }

  async function withEventCount(member: Member): Promise<MemberView> {
    const [view] = await withEventCounts([member]);
    return view;
  }

  /** The member named in the URL, or a 404. */
  async function find(id: string): Promise<Member> {
    const memberId = parseMemberId(id);
    const member = memberId.ok ? await repo.members.get(memberId.value) : null;
    if (!member) throw notFound("Member", id);
    return member;
  }

  async function assertEmailFree(email: Email, exceptId?: MemberId): Promise<void> {
    const sameEmail = await repo.members.list({ email });
    if (sameEmail.some((member) => member.id !== exceptId)) {
      throw conflict(`A member with email ${email} already exists`, { field: "email" });
    }
  }

  return {
    /** Adds `eventsAttended` to stored members. Used by the events service for attendee lists. */
    withEventCounts,

    /** Members matching the filter, sorted by name. */
    async list(filter: MemberFilter = {}): Promise<MemberView[]> {
      const members = await repo.members.list(filter);
      return (await withEventCounts(members)).sort(byName);
    },

    async get(id: string): Promise<MemberView> {
      return withEventCount(await find(id));
    },

    async create(body: unknown): Promise<MemberView> {
      const fields = expectKnownKeys(body, MEMBER_FIELDS, MEMBER_READ_ONLY);
      const draft = expectValid(parseMember(fields, clubToday()));
      await assertEmailFree(draft.email);
      return withEventCount(await repo.members.create(draft));
    },

    /** PATCH: the sent fields replace the stored ones; the result must be a valid member. */
    async update(id: string, body: unknown): Promise<MemberView> {
      const current = await find(id);
      const patch = expectKnownKeys(body, MEMBER_FIELDS, MEMBER_READ_ONLY);
      const draft = expectValid(parseMember(mergePatch(current, patch), clubToday()));
      await assertEmailFree(draft.email, current.id);
      const updated = await repo.members.update(current.id, draft);
      if (!updated) throw notFound("Member", id);
      return withEventCount(updated);
    },

    /**
     * Deletes the member and removes them from every attendee list and lead list.
     * Usually better to set status to "inactive" or "alumni", which keeps history.
     */
    async remove(id: string): Promise<void> {
      const member = await find(id);
      await repo.transaction(async (tx) => {
        for (const event of await tx.events.list({ attendeeId: member.id })) {
          await tx.events.removeAttendee(event.id, member.id);
        }
        for (const engagement of await tx.engagements.list({ leadId: member.id })) {
          await tx.engagements.update(engagement.id, {
            ...engagement,
            leadIds: engagement.leadIds.filter((leadId) => leadId !== member.id),
          });
        }
        await tx.members.delete(member.id);
      });
    },

    /** Every event this member is an attendee of, newest first (cancelled ones included, with their status). */
    async events(id: string): Promise<EventView[]> {
      const member = await find(id);
      const day = clubToday();
      const events = await repo.events.list({ attendeeId: member.id });
      return events.sort(byDateDesc).map((event) => toEventView(event, day));
    },
  };
}

export type MemberService = ReturnType<typeof createMemberService>;
