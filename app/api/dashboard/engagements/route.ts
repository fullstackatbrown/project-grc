import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseEngagementQuery } from "@/app/lib/dashboard/inputs/client";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/engagements?clientId=&status=&leadId= */
export const GET = dashboardRoute(async (request) => {
  const filter = parseEngagementQuery(new URL(request.url).searchParams);
  return json(await getServices().engagements.list(filter));
});

/** POST /api/dashboard/engagements */
export const POST = dashboardRoute(async (request) => {
  const engagement = await getServices().engagements.create(await readJsonObject(request));
  return created(engagement, `/api/dashboard/engagements/${engagement.id}`);
});
