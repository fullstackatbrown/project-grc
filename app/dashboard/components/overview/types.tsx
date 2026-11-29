export type ClientStatus = "Active" | "In Review" | "Onboarding" | "Paused";

export type MilestoneStatus = "Due Soon" | "Upcoming" | "Completed";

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
    id: number;
    title: string;
    date: string; // ISO YYYY-MM-DD
    attended: number;
}

export interface ClientEngagement {
    id: number;
    name: string;
    industry: string;
    status: ClientStatus;
}

export interface Milestone {
    id: number;
    title: string;
    owner: string;
    dueDate: string; // ISO YYYY-MM-DD
    status: MilestoneStatus;
}

export interface BudgetCategory {
    id: string;
    label: string;
    spent: number;
    allocated: number;
    color: string;
}

export interface BudgetSummary {
    fiscalTerm: string;
    totalAllocated: number;
    categories: BudgetCategory[];
}
