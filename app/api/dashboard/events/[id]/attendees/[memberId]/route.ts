import { dashboardRoute, json, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

type Context = RouteParams<{ id: string; memberId: string }>;

/** PUT /api/dashboard/events/{id}/attendees/{memberId}: mark attending. Returns the attendee list. */
export const PUT = dashboardRoute<Context>(async (_request, { params }) => {
  const { id, memberId } = await params;
  return json(await getServices().events.addAttendee(id, memberId));
});

/** DELETE /api/dashboard/events/{id}/attendees/{memberId}: unmark. Returns the attendee list (200, not 204). */
export const DELETE = dashboardRoute<Context>(async (_request, { params }) => {
  const { id, memberId } = await params;
  return json(await getServices().events.removeAttendee(id, memberId));
});
