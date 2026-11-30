import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseEventQuery } from "@/app/lib/dashboard/inputs/event";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/events?status=&type=&from=&to=&engagementId=&attendeeId= */
export const GET = dashboardRoute(async (request) => {
  const query = parseEventQuery(new URL(request.url).searchParams);
  return json(await getServices().events.list(query));
});

/** POST /api/dashboard/events */
export const POST = dashboardRoute(async (request) => {
  const event = await getServices().events.create(await readJsonObject(request));
  return created(event, `/api/dashboard/events/${event.id}`);
});
