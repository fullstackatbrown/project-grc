import Section from "../components/Section";
import SectionHeading from "../components/SectionHeading";
import InsightCard from "../components/InsightCard";
import PageHeader from "../components/PageHeader";
import { getInsightsPageData } from "./data";

export default async function InsightsPage() {
    const news = await getInsightsPageData();

    return (
        <main className="min-h-screen">
            <PageHeader headerTitle="Insights articles" />
            <Section>
                <SectionHeading accent="navy">Research from emerging analysts</SectionHeading>
                <p className="max-w-4xl">
                    New analysts at Brown GRC are tasked with writing insights
                    articles &mdash; compilations of ideas and informed
                    perspectives from across all our target industry sectors.
                    Insights articles are unique to GRC at Brown, providing a
                    structured springboard for our emerging talent to get a feel
                    for our research-based consulting process.
                </p>
                <div className="mt-16 grid grid-cols-1 gap-x-20 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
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
            </Section>
        </main>
    );
}
