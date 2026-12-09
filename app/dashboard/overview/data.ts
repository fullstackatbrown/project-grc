import { periodLabel } from "@/app/dashboard/finances/components/period";
import { clubToday } from "@/app/lib/dashboard/clock";
import { academicYearOf, academicYearRange } from "@/app/lib/dashboard/derive";
import { getServices } from "@/app/lib/dashboard/services";
import {
    EXPENSE_CATEGORY_LABELS,
    SEMESTER_TERM_LABELS,
    semesterOf,
    yearMonthOf,
    type ExpenseCategory,
    type ISODate,
} from "@/types/dashboard";
import type { MilestoneStatus, OverviewData } from "../components/overview/types";
import { buildKpiMetrics } from "../components/overview/utils";

/** Rows each card lists; its "View all" link goes to the full page. */
const CARD_ROWS = 4;

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
    events: "#1B3A6B",
    catering: "#2BB5C0",
    marketing: "#5B7DB1",
    software: "#8E9AAF",
    travel: "#1F8F98",
    supplies: "#3E5C8A",
    other: "#B8C2D1",
};

const dollars = (cents: number) => cents / 100;

/** "2026-12" -> "2027-01". */
function nextMonth(yearMonth: string): string {
    const [year, month] = yearMonth.split("-").map(Number);
    return month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;
}

/** Overdue before this month, Due Soon this month or next, Upcoming after that. */
function milestoneStatus(target: string, today: ISODate): MilestoneStatus {
    const thisMonth = yearMonthOf(today);
    if (target < thisMonth) return "Overdue";
    return target <= nextMonth(thisMonth) ? "Due Soon" : "Upcoming";
}

export async function loadOverview(): Promise<OverviewData> {
    const services = getServices();
    const today = clubToday();
    const academicYear = academicYearOf(today);

    const [summary, events, clients, engagements, industries, milestones] = await Promise.all([
        services.summary.get(academicYearRange(academicYear)),
        services.events.list(), // newest first
        services.clients.list(),
        services.engagements.list(),
        services.industries.list(),
        services.milestones.list(), // soonest target first
    ]);

    const semester = semesterOf(today);
    const term = `${SEMESTER_TERM_LABELS[semester.term]} ${semester.year}`;
    const eventsThisSemester = events.filter((event) => {
        const eventSemester = semesterOf(event.date);
        return (
            event.status !== "cancelled" &&
            eventSemester.term === semester.term &&
            eventSemester.year === semester.year
        );
    });

    const activeClientIds = new Set(
        engagements.filter((engagement) => engagement.status.kind === "active").map((e) => e.clientId),
    );
    const industryNames = new Map(industries.map((industry) => [industry.id, industry.name]));

    return {
        term,

        kpis: buildKpiMetrics({
            memberCount: summary.members.active,
            eventCount: eventsThisSemester.length,
            activeClientsCount: summary.portfolio.activeClients,
            treasuryBalance: dollars(summary.finances.balance),
            industryCount: summary.industries.represented,
            milestoneCount: summary.milestones.total,
            fiscalTerm: term,
        }),

        recentEvents: events
            .filter((event) => event.status === "completed")
            .slice(0, CARD_ROWS)
            .map((event) => ({ id: event.id, title: event.name, date: event.date, attended: event.attendance })),

        activeClients: clients
            .filter((client) => activeClientIds.has(client.id))
            .slice(0, CARD_ROWS)
            .map((client) => ({
                id: client.id,
                name: client.name,
                industry: industryNames.get(client.industryId) ?? "—",
                status: "Active" as const,
            })),

        upcomingMilestones: milestones
            .filter((milestone) => milestone.status.kind !== "completed")
            .slice(0, CARD_ROWS)
            .map((milestone) => ({
                id: milestone.id,
                title: milestone.title,
                target: milestone.target,
                status: milestoneStatus(milestone.target, today),
            })),

        budget: {
            period: periodLabel(academicYear),
            income: dollars(summary.finances.income),
            categories: summary.finances.expensesByCategory.map(({ key, amount }) => ({
                id: key,
                label: EXPENSE_CATEGORY_LABELS[key],
                spent: dollars(amount),
                color: CATEGORY_COLORS[key],
            })),
        },
    };
}
