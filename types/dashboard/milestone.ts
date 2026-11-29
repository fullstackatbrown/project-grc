import type { ISODate, MilestoneId, YearMonth } from "./primitives";

export const MILESTONE_STATUS_KINDS = ["pending", "in_progress", "completed"] as const;
export type MilestoneStatusKind = (typeof MILESTONE_STATUS_KINDS)[number];

export type MilestoneStatus =
  | { readonly kind: "pending" }
  | { readonly kind: "in_progress" }
  | { readonly kind: "completed"; readonly completedOn: ISODate };

export type Milestone = {
  readonly id: MilestoneId;
  readonly title: string;
  readonly description: string | null;
  readonly target: YearMonth;
  readonly status: MilestoneStatus;
};
