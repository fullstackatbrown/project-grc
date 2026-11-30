import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseMilestoneQuery } from "@/app/lib/dashboard/inputs/milestone";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/milestones?status= */
export const GET = dashboardRoute(async (request) => {
  const filter = parseMilestoneQuery(new URL(request.url).searchParams);
  return json(await getServices().milestones.list(filter));
});

/** POST /api/dashboard/milestones */
export const POST = dashboardRoute(async (request) => {
  const milestone = await getServices().milestones.create(await readJsonObject(request));
  return created(milestone, `/api/dashboard/milestones/${milestone.id}`);
});
