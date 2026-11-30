import type {
    BudgetSummary,
    ClientEngagement,
    ClientStatus,
    KpiAccent,
    KpiMetric,
    Milestone,
    MilestoneStatus,
    RecentEvent,
} from "./types";

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
});

export function formatCurrency(amount: number): string {
    return currencyFormatter.format(amount);
}

/**
 * Formats larger balances compactly (e.g. 14200 -> "$14.2k") so the 6-card row never wraps.
 */
export function formatCompactCurrency(amount: number): string {
    if (Math.abs(amount) >= 1000) {
        const inThousands = amount / 1000;
        const formatted = Number.isInteger(inThousands)
            ? inThousands.toFixed(0)
            : inThousands.toFixed(1);
        return `$${formatted}k`;
    }
    return formatCurrency(amount);
}

/**
 * Formats an ISO YYYY-MM-DD date in UTC to prevent local-timezone day shifts.
 */
export function formatDisplayDate(isoDate: string): string {
    const [year, month, day] = isoDate.split("-").map(Number);
    if (!year || !month || !day) return isoDate;
    return dateFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

export function calculatePercentage(part: number, total: number): number {
    if (total <= 0) return 0;
    return Math.round((part / total) * 100);
}

export function clampPercentage(pct: number): number {
    return Math.min(100, Math.max(0, pct));
}

export function summarizeBudget(budget: BudgetSummary) {
    const totalSpent = budget.categories.reduce((sum, item) => sum + item.spent, 0);
    const remaining = budget.totalAllocated - totalSpent;
    const utilizationPct = calculatePercentage(totalSpent, budget.totalAllocated);

    return {
        totalSpent,
        remaining,
        utilizationPct,
        isOverBudget: remaining < 0,
    };
}

export function buildKpiMetrics(params: {
    memberCount: number;
    events: RecentEvent[];
    clients: ClientEngagement[];
    treasuryBalance: number;
    industryCount: number;
    milestones: Milestone[];
    fiscalTerm: string;
}): KpiMetric[] {
    const {
        memberCount,
        events,
        clients,
        treasuryBalance,
        industryCount,
        milestones,
        fiscalTerm,
    } = params;

    const activeClientsCount = clients.filter((c) => c.status === "Active").length;

    return [
        {
            id: "members",
            label: "Members",
            value: String(memberCount),
            subtitle: `${fiscalTerm} roster`,
            href: "/dashboard/members",
            accent: "navy",
        },
        {
            id: "events",
            label: "Events",
            value: String(events.length),
            subtitle: "this semester",
            href: "/dashboard/events",
            accent: "teal",
        },
        {
            id: "clients",
            label: "Active Clients",
            value: String(activeClientsCount),
            subtitle: "ongoing projects",
            href: "/dashboard/clients",
            accent: "navy",
        },
        {
            id: "balance",
            label: "Balance",
            value: formatCompactCurrency(treasuryBalance),
            subtitle: "club treasury",
            href: "/dashboard/finances",
            accent: "teal",
        },
        {
            id: "industries",
            label: "Industries",
            value: String(industryCount),
            subtitle: "sectors served",
            href: "/dashboard/industries",
            accent: "navy",
        },
        {
            id: "milestones",
            label: "Milestones",
            value: String(milestones.length),
            subtitle: "in timeline",
            href: "/dashboard/milestones",
            accent: "teal",
        },
    ];
}

const KPI_ACCENT_STYLES: Record<KpiAccent, string> = {
    navy: "border-t-grc-navy",
    teal: "border-t-grc-teal",
};

export function getKpiAccentClass(accent: KpiAccent): string {
    return KPI_ACCENT_STYLES[accent];
}

const CLIENT_STATUS_STYLES: Record<ClientStatus, string> = {
    Active: "bg-grc-teal/10 text-[#1f8f98]",
    "In Review": "bg-grc-navy/10 text-grc-navy",
    Onboarding: "bg-[#5B7DB1]/15 text-grc-navy",
    Paused: "bg-gray-100 text-grc-muted",
};

export function getClientStatusClasses(status: ClientStatus): string {
    return CLIENT_STATUS_STYLES[status];
}

const MILESTONE_STATUS_STYLES: Record<MilestoneStatus, string> = {
    "Due Soon": "border border-red-200 bg-red-50 text-red-600",
    Upcoming: "bg-grc-teal/10 text-[#1f8f98]",
    Completed: "bg-gray-100 text-grc-muted",
};

export function getMilestoneStatusClasses(status: MilestoneStatus): string {
    return MILESTONE_STATUS_STYLES[status];
}
