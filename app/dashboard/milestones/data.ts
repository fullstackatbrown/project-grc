import { getServices } from "@/app/lib/dashboard/services";
import { fromApiMilestone } from "@/lib/milestones";

export async function getMilestonesPageData() {
  const milestones = await getServices().milestones.list();
  return milestones.map(fromApiMilestone);
}
