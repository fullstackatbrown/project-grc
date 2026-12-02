export type ClientStatus = "Active" | "In Review" | "Onboarding" | "Paused";

export type MilestoneStatus = "Overdue" | "Due Soon" | "Upcoming";

export type KpiAccent = "navy" | "teal";

export interface KpiMetric {
    id: string;
    label: string;
    value: string;
    subtitle: string;
    href: string;
    accent: KpiAccent;
}

export interface RecentEvent {
    id: string;
    title: string;
    date: string; // ISO YYYY-MM-DD
    attended: number;
}

export interface ClientEngagement {
    id: string;
    name: string;
    industry: string;
    status: ClientStatus;
}

export interface Milestone {
    id: string;
    title: string;
    target: string; // YYYY-MM
    status: MilestoneStatus;
}

/** Dollars spent in one expense category. */
export interface BudgetCategory {
    id: string;
    label: string;
    spent: number;
    color: string;
}

export interface BudgetSummary {
    /** The academic year the totals cover, e.g. "2026–27". */
    period: string;
    /** Dollars received in the period. */
    income: number;
    /** Largest first. */
    categories: BudgetCategory[];
}

export interface OverviewData {
    /** The current semester, e.g. "Fall 2026". */
    term: string;
    kpis: KpiMetric[];
    recentEvents: RecentEvent[];
    activeClients: ClientEngagement[];
    upcomingMilestones: Milestone[];
    budget: BudgetSummary;
}
