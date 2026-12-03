import { connection } from "next/server";
import MilestonesPage from "@/app/dashboard/components/MilestonesPage";
import { getMilestonesPageData } from "./data";

export default async function Page() {
  await connection();
  const milestones = await getMilestonesPageData();
  return <MilestonesPage initialMilestones={milestones} />;
}
