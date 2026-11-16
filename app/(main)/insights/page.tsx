import AccentLine from "../components/AccentLine";
import InsightCard from "../components/InsightCard";
import PageHeader from "../components/PageHeader";

type Insight = {
    id: string;
    date: string;
    title: string;
    description: string;
    url: string;
};

const insights: Insight[] = [
    {
        id: "market-analysis-2026",
        title: "Student Housing Market Analysis",
        date: "Fall 2026",
        description:
            "A discussion of recent trends in housing supply, demand, and affordability in Providence, and how that affects students.",
        url: "/insights/student-housing",
    },
    {
        id: "energy-transition",
        title: "Energy Transition Outlook",
        date: "Spring 2026",
        description:
            "We examine emerging trends in renewable energy investment, including changes in key renewable energy statistics.",
        url: "/insights/energy-transition",
    },
    {
        id: "retail-trends",
        title: "The Future of Retail",
        date: "Fall 2025",
        description:
            "A review of changing consumer behavior and the retail industry.",
        url: "/insights/retail-trends",
    },
    {
        id: "1",
        title: "Student Housing Market Analysis",
        date: "Fall 2026",
        description:
            "A discussion of recent trends in housing supply, demand, and affordability in Providence, and how that affects students.",
        url: "/insights/student-housing",
    },
    {
        id: "2",
        title: "Energy Transition Outlook",
        date: "Spring 2026",
        description:
            "We examine emerging trends in renewable energy investment, including changes in key renewable energy statistics.",
        url: "/insights/energy-transition",
    },
    {
        id: "3",
        title: "The Future of Retail",
        date: "Fall 2025",
        description:
            "A review of changing consumer behavior and the retail industry.",
        url: "/insights/retail-trends",
    },
];

export default function InsightsPage() {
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
                    {insights.map((insight) => (
                        <InsightCard
                            key={insight.id}
                            date={insight.date}
                            title={insight.title}
                            description={insight.description}
                            href={insight.url}
                        />
                    ))}
                </div>
            </section>
        </main>
    );
}
