import { dashboardRoute, json, readJsonObject, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

type Context = RouteParams<{ id: string }>;

/** GET /api/dashboard/events/{id}/attendees: members sorted by name, each with eventsAttended. */
export const GET = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  return json(await getServices().events.attendees(id));
});

/** PUT /api/dashboard/events/{id}/attendees with { "memberIds": [...] }: replaces the whole list. */
export const PUT = dashboardRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  return json(await getServices().events.setAttendees(id, await readJsonObject(request)));
});
