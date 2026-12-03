import { connection } from "next/server";
import { getServices } from "@/app/lib/dashboard/services";
import { toClientRows } from "./api";
import ClientsView from "./components/ClientsView";

export const metadata = { title: "Clients" };

export default async function DashboardClientsPage() {
  await connection();

  const services = getServices();
  const [clients, engagements, industries] = await Promise.all([
    services.clients.list(),
    services.engagements.list(),
    services.industries.list(),
  ]);

  return (
    <ClientsView
      initialRows={toClientRows(clients, engagements, industries)}
      industries={industries.map((industry) => industry.name)}
    />
  );
}
