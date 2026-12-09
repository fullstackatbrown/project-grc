import "server-only";
import { getServices } from "@/app/lib/dashboard/services";
import { toClientRows } from "./api";

export async function getDashboardClientsPageData() {
  const services = getServices();
  const [clients, engagements, industries] = await Promise.all([
    services.clients.list(),
    services.engagements.list(),
    services.industries.list(),
  ]);
  return {
    initialRows: toClientRows(clients, engagements, industries),
    industries: industries.map((industry) => industry.name),
  };
}
