import type { Metadata } from "next";
import DashboardShell from "./components/DashboardShell";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, verifySessionToken } from "../lib/auth";

export const metadata: Metadata = {
  title: { template: "%s | GRC Brown Dashboard", default: "GRC Brown | Dashboard" },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!verifySessionToken(token)) {
    redirect("/login");
  }

  return <DashboardShell>{children}</DashboardShell>;
}

