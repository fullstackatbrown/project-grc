import { dashboardApi } from "@/app/lib/api/client";
import type { Client as ApiClient, Engagement, EngagementStatusBody, IndustryView } from "@/app/lib/api/contract";
import { clubToday } from "@/app/lib/dashboard/clock";
import { semesterOf } from "@/types/dashboard";
import { INDUSTRIES, type Client, type ClientDraft, type Industry } from "./data";

export type ClientRow = Client & {
  clientId: string;
  engagementId: string | null;
  contactEmail: string | null;
};

// ---- API → rows ---------------------------------------------------------------------

function projectOf(engagement: Engagement | undefined): Pick<Client, "project" | "progress" | "status"> {
  if (!engagement) return { project: "", progress: 0, status: "pending" };
  switch (engagement.status.kind) {
    case "active":
      return { project: engagement.title, progress: engagement.status.progress, status: "active" };
    case "completed":
      return { project: engagement.title, progress: 100, status: "completed" };
    default:
      return { project: engagement.title, progress: 0, status: "pending" };
  }
}

/** Builds the table rows. `engagements` must be newest first, which is how the API returns them. */
export function toClientRows(
  clients: readonly ApiClient[],
  engagements: readonly Engagement[],
  industries: readonly IndustryView[],
): ClientRow[] {
  return clients.map((client, index) => {
    const engagement = engagements.find((e) => e.clientId === client.id && e.status.kind !== "cancelled");
    const industryName = industries.find((industry) => industry.id === client.industryId)?.name ?? "Other";
    return {
      // The page's components key rows by a number.
      id: index + 1,
      name: client.name,
      industry:
        INDUSTRIES.find((name) => name.toLowerCase() === industryName.toLowerCase()) ?? (industryName as Industry),
      contact: client.contact?.name ?? "",
      ...projectOf(engagement),
      clientId: client.id,
      engagementId: engagement?.id ?? null,
      contactEmail: client.contact?.email ?? null,
    };
  });
}

export async function loadClientRows(): Promise<ClientRow[]> {
  const [clients, engagements, industries] = await Promise.all([
    dashboardApi.clients.list(),
    dashboardApi.engagements.list(),
    dashboardApi.industries.list(),
  ]);
  return toClientRows(clients, engagements, industries);
}

// ---- rows → API ---------------------------------------------------------------------

function statusBody(draft: ClientDraft): EngagementStatusBody {
  switch (draft.status) {
    case "active":
      return { kind: "active", progress: draft.progress };
    case "completed":
      return { kind: "completed" };
    case "pending":
      return { kind: "proposed" };
  }
}

/** The id of the industry with this name, creating the industry if it doesn't exist yet. */
async function industryIdFor(name: string): Promise<string> {
  const existing = (await dashboardApi.industries.list()).find(
    (industry) => industry.name.toLowerCase() === name.toLowerCase(),
  );
  return existing ? existing.id : (await dashboardApi.industries.create({ name })).id;
}

function createEngagement(clientId: string, title: string, status: EngagementStatusBody) {
  return dashboardApi.engagements.create({ clientId, title, semester: semesterOf(clubToday()), status });
}

/** Adds a client (and its project, if one was entered), or saves the changes to an existing row. */
export async function saveClient(draft: ClientDraft, existing?: ClientRow): Promise<void> {
  const contactName = draft.contact.trim();
  const clientBody = {
    name: draft.name.trim(),
    industryId: await industryIdFor(draft.industry),
    // The page only edits the contact's name. Keep the stored email unless the contact person changed.
    contact: contactName
      ? { name: contactName, email: existing && existing.contact === contactName ? existing.contactEmail : null }
      : null,
  };
  const project = draft.project.trim();
  const status = statusBody(draft);

  if (existing) {
    await dashboardApi.clients.update(existing.clientId, clientBody);
    if (existing.engagementId) {
      // An engagement needs a title, so clearing Project keeps the current one.
      await dashboardApi.engagements.update(existing.engagementId, project ? { title: project, status } : { status });
    } else if (project) {
      await createEngagement(existing.clientId, project, status);
    }
    return;
  }

  const client = await dashboardApi.clients.create(clientBody);
  if (!project) return;
  try {
    await createEngagement(client.id, project, status);
  } catch (err) {
    // Undo the half-finished add, so saving again doesn't create the client twice.
    await dashboardApi.clients.remove(client.id);
    throw err;
  }
}

/** Deletes the client. The API refuses while it has engagements, so those (its projects) go first. */
export async function deleteClient(row: ClientRow): Promise<void> {
  for (const engagement of await dashboardApi.engagements.list({ clientId: row.clientId })) {
    await dashboardApi.engagements.remove(engagement.id);
  }
  await dashboardApi.clients.remove(row.clientId);
}
