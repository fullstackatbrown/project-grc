export type ClientStatus = "Active" | "In Review" | "Onboarding" | "Paused";

export type MilestoneStatus = "Overdue" | "Due Soon" | "Upcoming";

export type KpiAccent = "navy" | "teal";

export interface KpiMetric {
    id: string;
    label: string;
    value: string;
    href: string;
    subtitle?: string;
}

export interface RecentEvent {
    id: string;
    title: string;
    date: string;
    attended: number;
}

export interface ActiveClient {
    id: string;
    name: string;
    industry: string;
}

export type ClientEngagement = ActiveClient;

export interface UpcomingMilestone {
    id: string;
    title: string;
    target: string;
    dueDate: string;
}

export interface Milestone {
    id: string;
    title: string;
    target: string;
    status: MilestoneStatus;
}

export interface BudgetCategory {
    id: string;
    label: string;
    spent: number;
    color: string;
}

export interface BudgetSnapshotCategory {
    key: string;
    label: string;
    amount: number;
    color: string;
}

export interface BudgetSnapshot {
    period: string;
    income: number;
    expenses: number;
    net: number;
    categories: BudgetSnapshotCategory[];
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
