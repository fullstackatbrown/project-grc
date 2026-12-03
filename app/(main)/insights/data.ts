import { getAllNews } from "@/app/lib/news";

export async function getInsightsPageData() {
  return getAllNews();
}
