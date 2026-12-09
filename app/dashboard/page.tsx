import { redirect } from "next/navigation";
import { dashboardHomePath } from "./data";

export default function DashboardIndex() {
  redirect(dashboardHomePath);
}
