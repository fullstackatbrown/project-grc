import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseClientQuery } from "@/app/lib/dashboard/inputs/client";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/clients?industryId= */
export const GET = dashboardRoute(async (request) => {
  const filter = parseClientQuery(new URL(request.url).searchParams);
  return json(await getServices().clients.list(filter));
});

/** POST /api/dashboard/clients */
export const POST = dashboardRoute(async (request) => {
  const client = await getServices().clients.create(await readJsonObject(request));
  return created(client, `/api/dashboard/clients/${client.id}`);
});
