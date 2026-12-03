import type { DashboardSummary } from "@/app/lib/dashboard/services";
import type { BadgeTone } from "../Badge";
import type { BudgetSummary, KpiMetric, MilestoneStatus } from "./types";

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

/** Formats larger balances compactly (e.g. 14200 -> "$14.2k") so the KPI row never wraps. */
export function formatCompactCurrency(amount: number): string {
    if (Math.abs(amount) >= 1000) {
        const inThousands = Math.abs(amount) / 1000;
        const formatted = Number.isInteger(inThousands)
            ? inThousands.toFixed(0)
            : inThousands.toFixed(1);
        return `${amount < 0 ? "-" : ""}$${formatted}k`;
    }
    return formatCurrency(amount);
}

/** Formats an ISO YYYY-MM-DD date in UTC to prevent local-timezone day shifts. */
export function formatDisplayDate(isoDate: string): string {
    const [year, month, day] = isoDate.split("-").map(Number);
    if (!year || !month || !day) return isoDate;
    return dateFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

const monthFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

/** "2027-03" -> "Mar 2027". */
export function formatMonth(yearMonth: string): string {
    const [year, month] = yearMonth.split("-").map(Number);
    if (!year || !month) return yearMonth;
    return monthFormatter.format(new Date(Date.UTC(year, month - 1, 1)));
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
    const remaining = budget.income - totalSpent;
    const utilizationPct =
        budget.income > 0 ? calculatePercentage(totalSpent, budget.income) : totalSpent > 0 ? 100 : 0;
    return { totalSpent, remaining, utilizationPct };
}

export function formatYearMonth(yearMonth: string): string {
    const [year, month] = yearMonth.split("-").map(Number);
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(Date.UTC(year, month - 1, 1)));
}

const termLabels = { fall: "Fall", spring: "Spring" } as const;

export function termLabel(today: string): string {
    const [year, month] = today.split("-").map(Number);
    return `${month >= 7 ? termLabels.fall : termLabels.spring} ${year}`;
}

type KpiParams = {
    memberCount: number;
    eventCount: number;
    activeClientsCount: number;
    treasuryBalance: number;
    industryCount: number;
    milestoneCount: number;
    fiscalTerm: string;
};

export function buildKpiMetrics(summary: DashboardSummary): KpiMetric[];
export function buildKpiMetrics(params: KpiParams): KpiMetric[];
export function buildKpiMetrics(input: DashboardSummary | KpiParams): KpiMetric[] {
    const params: KpiParams =
        "memberCount" in input
            ? input
            : {
                  memberCount: input.members.active,
                  eventCount: input.events.total,
                  activeClientsCount: input.portfolio.activeClients,
                  treasuryBalance: input.finances.balance / 100,
                  industryCount: input.industries.represented,
                  milestoneCount: input.milestones.total,
                  fiscalTerm: "",
              };

    return [
        {
            id: "members",
            label: "Members",
            value: String(params.memberCount),
            href: "/dashboard/members",
        },
        {
            id: "events",
            label: "Events",
            value: String(params.eventCount),
            ...(params.fiscalTerm ? { subtitle: "this semester" } : {}),
            href: "/dashboard/events",
        },
        {
            id: "clients",
            label: "Active clients",
            value: String(params.activeClientsCount),
            href: "/dashboard/clients",
        },
        {
            id: "balance",
            label: "Balance",
            value: formatCompactCurrency(params.treasuryBalance),
            href: "/dashboard/finances",
        },
        {
            id: "industries",
            label: "Sectors served",
            value: String(params.industryCount),
            href: "/dashboard/industries",
        },
        {
            id: "milestones",
            label: "Milestones",
            value: String(params.milestoneCount),
            ...(params.fiscalTerm ? { subtitle: "in timeline" } : {}),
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

export const milestoneStatusTone: Record<MilestoneStatus, BadgeTone> = {
    Overdue: "red",
    "Due Soon": "teal",
    Upcoming: "muted",
};
