import type { Metadata } from "next";
import { fixtureClients, fixtureIndustries } from "@/app/lib/dashboard/fixtures";
import IndustriesPanel from "./IndustriesPanel";

export const metadata: Metadata = { title: "Industries" };

export default function IndustriesPage() {
  return <IndustriesPanel clients={fixtureClients} industries={fixtureIndustries} />;
}
