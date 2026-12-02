import { connection } from "next/server";
import { clubToday } from "@/app/lib/dashboard/clock";
import PageHeader from "../components/PageHeader";
import { ActiveClientsCard } from "../components/overview/ActiveClientsCard";
import { BudgetSnapshotCard } from "../components/overview/BudgetSnapshotCard";
import { KpiGrid } from "../components/overview/KpiGrid";
import { RecentEventsCard } from "../components/overview/RecentEventsCard";
import { UpcomingMilestonesCard } from "../components/overview/UpcomingMilestonesCard";
import { loadOverview } from "../components/overview/load";
import { termLabel } from "../components/overview/utils";

export const metadata = { title: "Overview" };

export default async function DashboardOverviewPage() {
  await connection();
  const today = clubToday();

  const term = termLabel(today);
  const { kpiMetrics, recentEvents, activeClients, upcomingMilestones, budget } = await loadOverview(today);

  return (
    <>
      <PageHeader title="Overview" description={`Global Research and Consulting, Brown University, ${term}`} />

      <KpiGrid metrics={kpiMetrics} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RecentEventsCard events={recentEvents} />
        <ActiveClientsCard clients={activeClients} />
        <UpcomingMilestonesCard milestones={upcomingMilestones} today={today} />
        <BudgetSnapshotCard budget={budget} />
      </div>
    </>
  );
}
