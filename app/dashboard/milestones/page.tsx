import { connection } from "next/server";
import { getServices } from "@/app/lib/dashboard/services";
import MilestonesPage from "@/app/dashboard/components/MilestonesPage";
import { fromApiMilestone } from "@/lib/milestones";

export default async function Page() {
  await connection();

  const milestones = await getServices().milestones.list();

  return <MilestonesPage initialMilestones={milestones.map(fromApiMilestone)} />;
}
