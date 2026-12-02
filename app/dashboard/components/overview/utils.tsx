import type { BadgeTone } from "../Badge";
import type {
    BudgetSummary,
    ClientEngagement,
    KpiMetric,
    Milestone,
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
            href: "/dashboard/members",
        },
        {
            id: "events",
            label: "Events",
            value: String(events.length),
            href: "/dashboard/events",
        },
        {
            id: "clients",
            label: "Active clients",
            value: String(activeClientsCount),
            href: "/dashboard/clients",
        },
        {
            id: "balance",
            label: "Balance",
            value: formatCompactCurrency(treasuryBalance),
            href: "/dashboard/finances",
        },
        {
            id: "industries",
            label: "Sectors served",
            value: String(industryCount),
            href: "/dashboard/industries",
        },
        {
            id: "milestones",
            label: "Milestones",
            value: String(milestones.length),
            href: "/dashboard/milestones",
        },
    ];
}

const DAY_MS = 86_400_000;

const weekdayFormatter = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" });

function utcDayNumber(isoDate: string): number {
    const [year, month, day] = isoDate.split("-").map(Number);
    return Date.UTC(year, month - 1, day) / DAY_MS;
}

function plural(count: number, unit: string): string {
    return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

export function describeDueDate(dueDate: string, today: string): { label: string; tone: BadgeTone } {
    const dueDay = utcDayNumber(dueDate);
    const todayDay = utcDayNumber(today);
    const daysAway = dueDay - todayDay;

    if (daysAway < 0) return { label: "Overdue", tone: "red" };
    if (daysAway === 0) return { label: "Due today", tone: "red" };
    if (daysAway === 1) return { label: "Tomorrow", tone: "navy" };

    const weekday = weekdayFormatter.format(new Date(dueDay * DAY_MS));
    const daysLeftThisWeek = 6 - new Date(todayDay * DAY_MS).getUTCDay();

    if (daysAway <= daysLeftThisWeek) return { label: `This ${weekday}`, tone: "navy" };
    if (daysAway <= daysLeftThisWeek + 7) return { label: `Next ${weekday}`, tone: "teal" };
    if (daysAway < 30) return { label: `In ${plural(Math.round(daysAway / 7), "week")}`, tone: "muted" };
    return { label: `In ${plural(Math.round(daysAway / 30), "month")}`, tone: "muted" };
}

export function describeMilestone(milestone: Milestone, today: string): { label: string; tone: BadgeTone } {
    if (milestone.status === "Completed") return { label: "Completed", tone: "muted" };
    return describeDueDate(milestone.dueDate, today);
}
