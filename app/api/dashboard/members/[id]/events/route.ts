import { dashboardRoute, json, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/members/{id}/events: the events this member attended, newest first. */
export const GET = dashboardRoute<RouteParams<{ id: string }>>(async (_request, { params }) => {
  const { id } = await params;
  return json(await getServices().members.events(id));
});
