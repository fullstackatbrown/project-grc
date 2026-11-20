import type { ClientId, Email, EngagementId, ISODate, IndustryId, MemberId, Percent, Semester } from "./primitives";

export type Contact = {
  readonly name: string;
  readonly email: Email | null;
};

export type Client = {
  readonly id: ClientId;
  readonly name: string;
  readonly industryId: IndustryId;
  readonly contact: Contact | null;
};

export const ENGAGEMENT_STATUS_KINDS = ["proposed", "active", "completed", "cancelled"] as const;
export type EngagementStatusKind = (typeof ENGAGEMENT_STATUS_KINDS)[number];

export type EngagementStatus =
  | { readonly kind: "proposed" }
  | { readonly kind: "active"; readonly progress: Percent }
  | { readonly kind: "completed"; readonly completedOn: ISODate }
  | { readonly kind: "cancelled" };

export type Engagement = {
  readonly id: EngagementId;
  readonly clientId: ClientId;
  readonly title: string;
  readonly semester: Semester;
  readonly leadIds: readonly MemberId[];
  readonly status: EngagementStatus;
};

export type ActiveEngagement = Engagement & {
  readonly status: Extract<EngagementStatus, { kind: "active" }>;
};
