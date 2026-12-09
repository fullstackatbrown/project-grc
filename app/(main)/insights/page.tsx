import Section from "../components/Section";
import SectionHeading from "../components/SectionHeading";
import InsightCard from "../components/InsightCard";
import PageHeader from "../components/PageHeader";
import { getInsightsPageData, insightsIntro } from "./data";

export default async function InsightsPage() {
    const news = await getInsightsPageData();

    return (
        <main className="min-h-screen">
            <PageHeader headerTitle="Insights articles" />
            <Section>
                <SectionHeading accent="navy">Research from emerging analysts</SectionHeading>
                <p className="max-w-4xl">{insightsIntro}</p>
                <div className="mt-16 grid grid-cols-1 gap-x-20 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                    {news.map((item) => (
                        <InsightCard
                            key={item.id}
                        date={item.date}
                            title={item.title}
                        description={item.description}
                        href={item.href}
                        />
                    ))}
                </div>
            </Section>
        </main>
    );
}
