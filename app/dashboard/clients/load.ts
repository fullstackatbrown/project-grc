import { getServices } from "@/app/lib/dashboard/services";
import type { Engagement } from "@/types/dashboard";
import type { Client, ClientStatus } from "./data";

function statusOf(engagement: Engagement | undefined): { status: ClientStatus; progress: number } {
  switch (engagement?.status.kind) {
    case "active":
      return { status: "active", progress: engagement.status.progress };
    case "completed":
      return { status: "completed", progress: 100 };
    default:
      return { status: "pending", progress: 0 };
  }
}

export async function loadClients() {
  const services = getServices();
  const [clients, engagements, industries] = await Promise.all([
    services.clients.list(),
    services.engagements.list(),
    services.industries.list(),
  ]);
  const industryNames = new Map(industries.map((industry) => [industry.id, industry.name]));

  const rows: Client[] = clients.map((client) => {
    const latest = engagements.find((e) => e.clientId === client.id && e.status.kind !== "cancelled");
    return {
      id: client.id,
      name: client.name,
      industry: industryNames.get(client.industryId) ?? "",
      contact: client.contact?.name ?? "",
      project: latest?.title ?? "",
      ...statusOf(latest),
    };
  });

  return { clients: rows, industries: industries.map((industry) => industry.name) };
}
