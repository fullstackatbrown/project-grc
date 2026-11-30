# Dashboard API

CRUD for the internal dashboard: members, industries, clients, engagements, events (with attendance), income, expenses, milestones, and a summary for the Overview page.

**Storage is in-memory for now** (seeded from `app/lib/dashboard/fixtures.ts`). Data resets when the dev server restarts. A Prisma implementation will replace it without changing these endpoints.

## Using it

**Client components:** use the typed client.

```ts
import { dashboardApi, DashboardApiError } from "@/app/lib/api/client";

const members = await dashboardApi.members.list({ status: "active" });
await dashboardApi.events.addAttendee(eventId, memberId);
await dashboardApi.milestones.markDone(milestoneId);

try {
  await dashboardApi.members.create(form);
} catch (e) {
  if (e instanceof DashboardApiError && e.fields) {
    // e.fields: { email: "invalid email ...", classYear: "..." }: show next to each input
  }
}
```

**Server components:** call the services directly (no HTTP round trip), and call `connection()` first. Otherwise `next build` bakes the data into the page at build time.

```ts
import { connection } from "next/server";
import { getServices } from "@/app/lib/dashboard/services";

export default async function Page() {
  await connection();
  const summary = await getServices().summary.get();
  // ...
}
```

Request and response types are in `app/lib/api/contract.ts`.

## Endpoints

All paths start with `/api/dashboard`.

| Resource | Routes | Filters (query string) | Extra response fields |
|---|---|---|---|
| Members | `GET POST /members` · `GET PATCH DELETE /members/{id}` · `GET /members/{id}/events` | `status`, `role`, `classYear`, `q` (name/email search) | `eventsAttended` |
| Industries | `GET POST /industries` · `GET PATCH DELETE /industries/{id}` | none | `clientCount` |
| Clients | `GET POST /clients` · `GET PATCH DELETE /clients/{id}` | `industryId` | |
| Engagements | `GET POST /engagements` · `GET PATCH DELETE /engagements/{id}` | `clientId`, `status`, `leadId` | |
| Events | `GET POST /events` · `GET PATCH DELETE /events/{id}` | `status` (upcoming/completed/cancelled), `type`, `from`, `to`, `engagementId`, `attendeeId` | `status`, `attendance` |
| Attendance | `GET PUT /events/{id}/attendees` · `PUT DELETE /events/{id}/attendees/{memberId}` | | Returns the attendee list (members with `eventsAttended`) |
| Income | `GET POST /income` · `GET PATCH DELETE /income/{id}` | `from`, `to`, `academicYear`, `source` | |
| Expenses | `GET POST /expenses` · `GET PATCH DELETE /expenses/{id}` | `from`, `to`, `academicYear`, `category`, `eventId` | |
| Milestones | `GET POST /milestones` · `GET PATCH DELETE /milestones/{id}` | `status` | |
| Summary | `GET /summary` | `academicYear`, or `from` + `to` (applies to finances only) | |

Lists are sorted: members, industries and clients by name; events, income and expenses newest first; engagements by semester (newest first); milestones by target month.

## Conventions

- **Responses:** `{ "data": ... }` on success, `{ "error": { "code", "message", "fields"?, "details"? } }` on failure. `Cache-Control: no-store`.
- **Status codes:** 200 read/update, 201 create (with `Location`), 204 delete, 400 `bad_request` (bad JSON, unknown keys or filters), 400 `validation_error` (see `fields`), 401 no access, 404 the resource in the URL doesn't exist, 409 `conflict`, 500 unexpected.
- **Money is integer cents.** `"amount": 1250` is $12.50. Decimals are rejected.
- **Dates** are `YYYY-MM-DD`; milestone `target` is `YYYY-MM`. "Today" is the club's date (America/New_York).
- **Status** (engagements, milestones) is always an object: `{ "kind": "active", "progress": 40 }`. Leave out `progress`/`completedOn` to keep the current value, or get the default (0 / today) when the kind changes. Mark Done is `PATCH { "status": { "kind": "completed" } }`.
- **PATCH** changes only the fields you send. Nested objects (`contact`, `semester`, `status`) are replaced whole, so send the complete object. `null` clears an optional field. GET output can be sent back as a PATCH (read-only fields like `id` and `eventsAttended` are ignored).
- **Unknown keys are rejected** (400) so no typos.
- **References are checked.** An id in a body that doesn't exist gives a 400 naming the field.
- **Attendance** can't be changed with PATCH; use the attendee endpoints (idempotent), and a cancelled event returns 409.

## Delete rules

| Deleting | Rule |
|---|---|
| Industry with clients | 409; `details.clientIds` lists them |
| Client with engagements | 409; `details.engagementIds` lists them |
| Engagement | Its events stay, with `engagementId: null` |
| Event | Its expenses stay, with `eventId: null` |
| Member | Removed from attendee and lead lists. Prefer setting `status` to `inactive` or `alumni`, which keeps history |
| Income, expense, milestone | Deleted |

## Access

`app/lib/auth/dashboard-access.ts` runs before every request. **Until dashboard auth exists, everything is allowed in development and denied (401) in production**, unless `DASHBOARD_AUTH_DISABLED=1` is set.

## Where things live

| Folder | What |
|---|---|
| `app/api/dashboard/**/route.ts` | Thin route handlers |
| `app/lib/api/` | HTTP helpers (`http.ts`), types (`contract.ts`), typed client (`client.ts`) |
| `app/lib/dashboard/services/` | All business rules |
| `app/lib/dashboard/inputs/` | Body and query parsing |
| `app/lib/dashboard/repository/` | Storage; `types.ts` is the contract for the Prisma version
