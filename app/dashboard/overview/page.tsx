import { connection } from "next/server";
import PageHeader from "../components/PageHeader";
import { ActiveClientsCard } from "../components/overview/ActiveClientsCard";
import { BudgetSnapshotCard } from "../components/overview/BudgetSnapshotCard";
import { KpiGrid } from "../components/overview/KpiGrid";
import { RecentEventsCard } from "../components/overview/RecentEventsCard";
import { UpcomingMilestonesCard } from "../components/overview/UpcomingMilestonesCard";
import { loadOverview } from "../components/overview/data";

export const metadata = { title: "Overview" };

export default async function DashboardOverviewPage() {
  await connection();

  const overview = await loadOverview();

  return (
    <>
      <PageHeader
        title="Overview"
        description={`Global Research and Consulting — Brown University · ${overview.term}`}
      />

      <KpiGrid metrics={overview.kpis} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RecentEventsCard events={overview.recentEvents} />
        <ActiveClientsCard clients={overview.activeClients} />
        <UpcomingMilestonesCard milestones={overview.upcomingMilestones} />
        <BudgetSnapshotCard budget={overview.budget} />
      </div>
    </>
  );
}
