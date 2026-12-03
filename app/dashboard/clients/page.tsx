import { connection } from "next/server";
import { getDashboardClientsPageData } from "./page-data";
import ClientsView from "./components/ClientsView";

export const metadata = { title: "Clients" };

export default async function DashboardClientsPage() {
  await connection();
  const pageData = await getDashboardClientsPageData();
  return <ClientsView {...pageData} />;
}
