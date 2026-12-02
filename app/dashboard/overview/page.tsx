import PageHeader from "../components/PageHeader";
import { ActiveClientsCard } from "../components/overview/ActiveClientsCard";
import { BudgetSnapshotCard } from "../components/overview/BudgetSnapshotCard";
import { KpiGrid } from "../components/overview/KpiGrid";
import { RecentEventsCard } from "../components/overview/RecentEventsCard";
import { UpcomingMilestonesCard } from "../components/overview/UpcomingMilestonesCard";
import {
  activeClients,
  budgetSnapshot,
  FISCAL_TERM,
  INDUSTRY_COUNT,
  recentEvents,
  TOTAL_MEMBERS,
  TREASURY_BALANCE,
  upcomingMilestones,
} from "../components/overview/data";
import { buildKpiMetrics } from "../components/overview/utils";

export const metadata = { title: "Overview" };

export default function DashboardOverviewPage() {
  const kpiMetrics = buildKpiMetrics({
    memberCount: TOTAL_MEMBERS,
    events: recentEvents,
    clients: activeClients,
    treasuryBalance: TREASURY_BALANCE,
    industryCount: INDUSTRY_COUNT,
    milestones: upcomingMilestones,
    fiscalTerm: FISCAL_TERM,
  });

  return (
    <>
      <PageHeader title="Overview" description={`Global Research and Consulting, Brown University, ${FISCAL_TERM}`} />

      <KpiGrid metrics={kpiMetrics} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RecentEventsCard events={recentEvents} />
        <ActiveClientsCard clients={activeClients} />
        <UpcomingMilestonesCard milestones={upcomingMilestones} />
        <BudgetSnapshotCard budget={budgetSnapshot} />
      </div>
    </>
  );
}
