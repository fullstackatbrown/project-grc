import type {
  Client,
  Engagement,
  EngagementStatusKind,
  EventStatus,
  EventType,
  Expense,
  ExpenseCategory,
  Income,
  IncomeSource,
  MemberRole,
  MemberStatus,
  Milestone,
  MilestoneStatusKind,
  SemesterTerm,
} from "@/types/dashboard";
import type { DashboardSummary, EventView, IndustryView, MemberView } from "@/app/lib/dashboard/services";
import type { ApiErrorCode } from "./http";

// ---- envelope -----------------------------------------------------------------

export type ApiSuccess<T> = { data: T };

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    /** Field name → message, for showing errors next to form inputs (validation_error). */
    fields?: Record<string, string>;
    /** Extra context, e.g. `{ clientIds: [...] }` when a delete is blocked (conflict). */
    details?: Record<string, unknown>;
  };
};

// ---- responses ------------------------------------------------------------------

export type { Client, DashboardSummary, Engagement, EventView, Expense, Income, IndustryView, MemberView, Milestone };

// ---- request bodies ---------------------------------------------------------------

export type MemberBody = {
  name: string;
  email: string;
  role: MemberRole;
  classYear: number;
  /** Default: today. */
  joinedOn?: string;
  /** Default: "active". */
  status?: MemberStatus;
};

export type IndustryBody = {
  name: string;
  /** Default: made from the name ("Food & Hunger" → "food-hunger"); kept on rename. */
  slug?: string;
  /** Default: null. */
  icon?: string | null;
};

export type ClientBody = {
  name: string;
  industryId: string;
  /** Default: null. Replaced whole on PATCH; null clears it. */
  contact?: { name: string; email?: string | null } | null;
};

/** Leave out progress/completedOn to keep the current value (same kind) or get the default (0 / today). */
export type EngagementStatusBody =
  | { kind: "proposed" }
  | { kind: "active"; progress?: number }
  | { kind: "completed"; completedOn?: string }
  | { kind: "cancelled" };

export type EngagementBody = {
  clientId: string;
  title: string;
  semester: { term: SemesterTerm; year: number };
  /** Default: []. */
  leadIds?: string[];
  status: EngagementStatusBody;
};

export type EventBody = {
  name: string;
  /** YYYY-MM-DD */
  date: string;
  type: EventType;
  /** Edit only on create. Afterwards, use the attendee endpoints. Default: []. */
  attendeeIds?: string[];
  /** Default: null. */
  engagementId?: string | null;
  /** Default: false. */
  cancelled?: boolean;
};

export type IncomeBody = {
  description: string;
  /** Integer cents: 125000 for $1,250.00. */
  amount: number;
  receivedOn: string;
  source: IncomeSource;
};

export type ExpenseBody = {
  description: string;
  /** Integer cents: 125000 for $1,250.00. */
  amount: number;
  /** YYYY-MM-DD */
  spentOn: string;
  category: ExpenseCategory;
  /** Default: null. */
  eventId?: string | null;
};

/** Leave out completedOn to keep the current date (already completed) or get today. */
export type MilestoneStatusBody = { kind: "pending" } | { kind: "in_progress" } | { kind: "completed"; completedOn?: string };

export type MilestoneBody = {
  title: string;
  /** Default: null. */
  description?: string | null;
  /** YYYY-MM */
  target: string;
  status: MilestoneStatusBody;
};

// PATCH bodies (any subset of the create fields)
export type MemberPatch = Partial<MemberBody>;
export type IndustryPatch = Partial<IndustryBody>;
export type ClientPatch = Partial<ClientBody>;
export type EngagementPatch = Partial<EngagementBody>;
export type EventPatch = Partial<Omit<EventBody, "attendeeIds">>;
export type IncomePatch = Partial<IncomeBody>;
export type ExpensePatch = Partial<ExpenseBody>;
export type MilestonePatch = Partial<MilestoneBody>;

// ---- query filters ----------------------------------------------------------------

export type NoQuery = Record<string, never>;

export type MemberQuery = { status?: MemberStatus; role?: MemberRole; classYear?: number; q?: string };
export type ClientQuery = { industryId?: string };
export type EngagementQuery = { clientId?: string; status?: EngagementStatusKind; leadId?: string };
export type EventQuery = {
  status?: EventStatus;
  type?: EventType;
  from?: string;
  to?: string;
  engagementId?: string;
  attendeeId?: string;
};
export type IncomeQuery = { 
  from?: string; 
  to?: string; 
  /** `academicYear=2026` is Jul 2026 – Jun 2027; it can't be combined with from/to. */
  academicYear?: number; 
  source?: IncomeSource
};
export type ExpenseQuery = {
  from?: string;
  to?: string;
  /** `academicYear=2026` is Jul 2026 – Jun 2027; it can't be combined with from/to. */
  academicYear?: number;
  category?: ExpenseCategory;
  eventId?: string;
};
export type MilestoneQuery = { status?: MilestoneStatusKind };
/** Finance totals only: an academic year or a from–to range (both). */
export type SummaryQuery = { academicYear: number } | { from: string; to: string };
