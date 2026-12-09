import { getAllNews } from "@/app/lib/news";

export async function getInsightsPageData() {
  const news = await getAllNews();
  return news.map((item) => ({
    id: item.id,
    date: item.metadata.year ? String(item.metadata.year) : "",
    title: item.title,
    description: item.metadata.summary ?? "",
    href: item.metadata.file?.url ?? item.metadata.external_link ?? undefined,
  }));
}

export const insightsIntro =
  "New analysts at Brown GRC are tasked with writing insights articles — compilations of ideas and informed perspectives from across all our target industry sectors. Insights articles are unique to GRC at Brown, providing a structured springboard for our emerging talent to get a feel for our research-based consulting process.";
