import { connection } from "next/server";
import ClientsView from "./components/ClientsView";
import { loadClients } from "./load";

export const metadata = { title: "Clients" };

export default async function DashboardClientsPage() {
  await connection();
  const { clients, industries } = await loadClients();
  return <ClientsView initialClients={clients} industries={industries} />;
}
