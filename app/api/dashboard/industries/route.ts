import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { expectNoQuery } from "@/app/lib/dashboard/inputs/query";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/industries */
export const GET = dashboardRoute(async (request) => {
  expectNoQuery(new URL(request.url).searchParams);
  return json(await getServices().industries.list());
});

/** POST /api/dashboard/industries */
export const POST = dashboardRoute(async (request) => {
  const industry = await getServices().industries.create(await readJsonObject(request));
  return created(industry, `/api/dashboard/industries/${industry.id}`);
});
