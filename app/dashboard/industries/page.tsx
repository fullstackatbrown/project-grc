import type { Metadata } from "next";
import IndustriesPanel from "./IndustriesPanel";

export const metadata: Metadata = {
  title: "Industries | GRC Dashboard",
};

export default function IndustriesPage() {
  // Local fixtures mirror the reference's three client sectors.
  // Replace with client data when the shared dashboard API is ready.
  const previewClients = [
    { industry: "Education" },
    { industry: "Environment" },
    { industry: "Food & Hunger" },
  ];

  return <IndustriesPanel clients={previewClients} />;
}
