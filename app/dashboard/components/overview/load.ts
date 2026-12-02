import { academicYearOf, academicYearRange, activeEngagements } from "@/app/lib/dashboard/derive";
import { getServices } from "@/app/lib/dashboard/services";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS, type ISODate } from "@/types/dashboard";
import { shortPeriodLabel } from "../../finances/components/period";
import { CHART_COLORS } from "../chartColors";
import type { ActiveClient, BudgetSnapshot, RecentEvent, UpcomingMilestone } from "./types";
import { buildKpiMetrics } from "./utils";

const PANEL_ROWS = 4;

function lastDayOfMonth(yearMonth: string): string {
    const [year, month] = yearMonth.split("-").map(Number);
    const day = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return `${yearMonth}-${String(day).padStart(2, "0")}`;
}

export async function loadOverview(today: ISODate) {
    const services = getServices();
    const academicYear = academicYearOf(today);

    const [summary, events, engagements, clients, industries, milestones] = await Promise.all([
        services.summary.get(academicYearRange(academicYear)),
        services.events.list({ status: "completed" }),
        services.engagements.list(),
        services.clients.list(),
        services.industries.list(),
        services.milestones.list(),
    ]);

    const recentEvents: RecentEvent[] = events.slice(0, PANEL_ROWS).map((event) => ({
        id: event.id,
        title: event.name,
        date: event.date,
        attended: event.attendance,
    }));

    const industryNames = new Map(industries.map((industry) => [industry.id, industry.name]));
    const activeClientIds = new Set(activeEngagements(engagements).map((engagement) => engagement.clientId));
    const activeClients: ActiveClient[] = clients
        .filter((client) => activeClientIds.has(client.id))
        .slice(0, PANEL_ROWS)
        .map((client) => ({
            id: client.id,
            name: client.name,
            industry: industryNames.get(client.industryId) ?? "",
        }));

    const upcomingMilestones: UpcomingMilestone[] = milestones
        .filter((milestone) => milestone.status.kind !== "completed")
        .slice(0, PANEL_ROWS)
        .map((milestone) => ({
            id: milestone.id,
            title: milestone.title,
            target: milestone.target,
            dueDate: lastDayOfMonth(milestone.target),
        }));

    const { finances } = summary;
    const budget: BudgetSnapshot = {
        period: shortPeriodLabel(academicYear),
        income: finances.income,
        expenses: finances.expenses,
        net: finances.net,
        categories: finances.expensesByCategory.map(({ key, amount }) => ({
            key,
            label: EXPENSE_CATEGORY_LABELS[key],
            amount,
            color: CHART_COLORS[EXPENSE_CATEGORIES.indexOf(key)],
        })),
    };

    return {
        kpiMetrics: buildKpiMetrics(summary),
        recentEvents,
        activeClients,
        upcomingMilestones,
        budget,
    };
}
