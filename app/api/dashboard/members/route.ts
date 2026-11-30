import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseMemberQuery } from "@/app/lib/dashboard/inputs/member";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/members?status=&role=&classYear=&q= */
export const GET = dashboardRoute(async (request) => {
  const filter = parseMemberQuery(new URL(request.url).searchParams);
  return json(await getServices().members.list(filter));
});

/** POST /api/dashboard/members */
export const POST = dashboardRoute(async (request) => {
  const member = await getServices().members.create(await readJsonObject(request));
  return created(member, `/api/dashboard/members/${member.id}`);
});
