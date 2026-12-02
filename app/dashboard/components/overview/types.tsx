export interface KpiMetric {
    id: string;
    label: string;
    value: string;
    href: string;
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

export interface UpcomingMilestone {
    id: string;
    title: string;
    target: string;
    dueDate: string;
}

export interface BudgetCategory {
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
    categories: BudgetCategory[];
}
