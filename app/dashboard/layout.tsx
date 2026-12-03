import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthClient, DASHBOARD_SESSION_COOKIE } from "@/app/lib/auth/supabase";
import DashboardShell from "./components/DashboardShell";

export const metadata: Metadata = {
  title: { template: "%s | GRC Brown Dashboard", default: "GRC Brown | Dashboard" },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(DASHBOARD_SESSION_COOKIE)?.value;
  if (!token) redirect("/login");

  const { data, error } = await createAuthClient().auth.getUser(token);
  if (error || !data.user) redirect("/login");

  return <DashboardShell>{children}</DashboardShell>;
}
