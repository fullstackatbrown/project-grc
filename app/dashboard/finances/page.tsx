import type { Metadata } from "next";
import { connection } from "next/server";
import FinancesView from "./components/FinancesView";
import { getFinancesPageData } from "./data";

export const metadata: Metadata = { title: "Finances" };

export default async function DashboardFinancesPage() {
  await connection();
  const pageData = await getFinancesPageData();
  return <FinancesView {...pageData} />;
}
