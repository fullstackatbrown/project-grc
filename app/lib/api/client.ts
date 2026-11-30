/**
 * Typed fetch client for the dashboard API, for client components:
 *
 *   const members = await dashboardApi.members.list({ status: "active" });
 *   await dashboardApi.events.addAttendee(eventId, memberId);
 *
 * Every call returns the response's `data`. A non-2xx response throws a
 * DashboardApiError; for a validation_error, `error.fields` maps each bad field
 * to a message you can show next to its input.
 *
 * Server components should call `getServices()` directly instead of this.
 */
import type {
  ApiErrorBody,
  ApiSuccess,
  Client,
  ClientBody,
  ClientPatch,
  ClientQuery,
  DashboardSummary,
  Engagement,
  EngagementBody,
  EngagementPatch,
  EngagementQuery,
  EventBody,
  EventPatch,
  EventQuery,
  EventView,
  Expense,
  ExpenseBody,
  ExpensePatch,
  ExpenseQuery,
  Income,
  IncomeBody,
  IncomePatch,
  IncomeQuery,
  IndustryBody,
  IndustryPatch,
  IndustryView,
  MemberBody,
  MemberPatch,
  MemberQuery,
  MemberView,
  Milestone,
  MilestoneBody,
  MilestonePatch,
  MilestoneQuery,
  NoQuery,
  SummaryQuery,
} from "./contract";

const BASE = "/api/dashboard";

export class DashboardApiError extends Error {
  override readonly name = "DashboardApiError";
  readonly status: number;
  readonly code: ApiErrorBody["error"]["code"];
  readonly fields?: Record<string, string>;
  readonly details?: Record<string, unknown>;

  constructor(status: number, error: ApiErrorBody["error"]) {
    super(error.message);
    this.status = status;
    this.code = error.code;
    if (error.fields) this.fields = error.fields;
    if (error.details) this.details = error.details;
  }
}

/** `{ status: "active", classYear: undefined }` → `?status=active`. */
function toQuery(query?: object): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

const segment = (id: string) => encodeURIComponent(id);

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    method,
    cache: "no-store",
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });

  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (payload as Partial<ApiErrorBody> | null)?.error;
    throw new DashboardApiError(
      response.status,
      error ?? { code: "internal_error", message: `Request failed with status ${response.status}` },
    );
  }
  return (payload as ApiSuccess<T>).data;
}

/** Defines the five calls every resource has */
function resource<View, Body, Patch, Query extends object>(path: string) {
  return {
    list: (query?: Query) => request<View[]>("GET", `${path}${toQuery(query)}`),
    get: (id: string) => request<View>("GET", `${path}/${segment(id)}`),
    create: (body: Body) => request<View>("POST", path, body),
    /** Only the fields sent change; nested objects (contact, semester, status) are replaced whole. */
    update: (id: string, patch: Patch) => request<View>("PATCH", `${path}/${segment(id)}`, patch),
    remove: (id: string) => request<void>("DELETE", `${path}/${segment(id)}`),
  };
}

const milestones = resource<Milestone, MilestoneBody, MilestonePatch, MilestoneQuery>("/milestones");

export const dashboardApi = {
  members: {
    ...resource<MemberView, MemberBody, MemberPatch, MemberQuery>("/members"),
    /** Events this member attended, newest first. */
    events: (id: string) => request<EventView[]>("GET", `/members/${segment(id)}/events`),
  },

  industries: resource<IndustryView, IndustryBody, IndustryPatch, NoQuery>("/industries"),
  clients: resource<Client, ClientBody, ClientPatch, ClientQuery>("/clients"),
  engagements: resource<Engagement, EngagementBody, EngagementPatch, EngagementQuery>("/engagements"),

  events: {
    ...resource<EventView, EventBody, EventPatch, EventQuery>("/events"),
    /** Attendees sorted by name, each with eventsAttended. */
    attendees: (id: string) => request<MemberView[]>("GET", `/events/${segment(id)}/attendees`),
    /** Replaces the whole attendee list. Returns the new list. */
    setAttendees: (id: string, memberIds: string[]) =>
      request<MemberView[]>("PUT", `/events/${segment(id)}/attendees`, { memberIds }),
    /** Marks one member as attending (idempotent operation). Returns the new list. */
    addAttendee: (id: string, memberId: string) =>
      request<MemberView[]>("PUT", `/events/${segment(id)}/attendees/${segment(memberId)}`),
    /** Unmarks one member (idempotent operation). Returns the new list. */
    removeAttendee: (id: string, memberId: string) =>
      request<MemberView[]>("DELETE", `/events/${segment(id)}/attendees/${segment(memberId)}`),
  },

  income: resource<Income, IncomeBody, IncomePatch, IncomeQuery>("/income"),
  expenses: resource<Expense, ExpenseBody, ExpensePatch, ExpenseQuery>("/expenses"),

  milestones: {
    ...milestones,
    /** Sets status to completed; completedOn becomes today (kept if already completed). */
    markDone: (id: string) => milestones.update(id, { status: { kind: "completed" } }),
  },

  summary: {
    /**
     * Dashboard stats. The query sets the range for the finance totals only:
     * `get({ academicYear: 2026 })` or `get({ from, to })`; leave it out for all time.
     */
    get:(query?: SummaryQuery) => request<DashboardSummary>("GET", `/summary${toQuery(query)}`),
  },
};
