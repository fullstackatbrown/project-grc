import type { Metadata } from "next";
import { connection } from "next/server";
import { getServices } from "@/app/lib/dashboard/services";
import IndustriesPanel from "./IndustriesPanel";

export const metadata: Metadata = { title: "Industries" };

export default async function IndustriesPage() {
  await connection();

  const services = getServices();
  const [clients, industries] = await Promise.all([services.clients.list(), services.industries.list()]);

  return <IndustriesPanel clients={clients} industries={industries} />;
}
