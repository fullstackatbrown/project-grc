import { connection } from "next/server";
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
      <div className="mb-6">
        <h1 className="font-serif text-2xl text-grc-navy sm:text-[28px]">Overview</h1>
        <p className="mt-1 text-xs text-grc-muted">
          Global Research and Consulting &mdash; Brown University &middot; {overview.term}
        </p>
      </div>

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
