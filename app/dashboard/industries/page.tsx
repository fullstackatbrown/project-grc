import type { Metadata } from "next";
import { connection } from "next/server";
import IndustriesPanel from "./IndustriesPanel";
import { getIndustriesPageData } from "./data";

export const metadata: Metadata = { title: "Industries" };

export default async function IndustriesPage() {
  await connection();
  const pageData = await getIndustriesPageData();
  return <IndustriesPanel {...pageData} />;
}
