import AccentLine from "../components/AccentLine";
import InsightCard from "../components/InsightCard";
import PageHeader from "../components/PageHeader";
import { getAllNews } from "@/app/lib/news";

export default async function InsightsPage() {
    const news = await getAllNews();

    return (
        <main className="min-h-screen">
            <PageHeader headerTitle="Insights Articles" />
            <section className="my-10 mx-10 md:my-25 md:mx-25 xl:max-w-5xl xl:mx-auto">
                <AccentLine color="#112F65" />
                <h2 className="max-w-200">Research from emerging analysts</h2>
                <p className="max-w-4xl">
                    New analysts at Brown GRC are tasked with writing insights
                    articles &mdash; compilations of ideas and informed
                    perspectives from across all our target industry sectors.
                    Insights articles are unique to GRC at Brown, providing a
                    structured springboard for our emerging talent to get a feel
                    for our research-based consulting process.
                </p>
                <div className="my-16 grid grid-cols-1 gap-x-20 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                    {news.map((item) => (
                        <InsightCard
                            key={item.id}
                            date={item.metadata.year ? String(item.metadata.year) : ""}
                            title={item.title}
                            description={item.metadata.summary ?? ""}
                            href={item.metadata.file?.url ?? item.metadata.external_link ?? undefined}
                        />
                    ))}
                </div>
            </section>
        </main>
    );
}
