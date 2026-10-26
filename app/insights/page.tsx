import AccentLine from "../components/AccentLine";
import InsightCard from "../components/InsightCard";
import PageHeader from "../components/PageHeader";

type Insight = {
    id: string;
    title: string;
    date?: string;
    description?: string;
    url?: string;
}

const insights: Insight[] = [
    {
        id: "market-analysis-2026",
        title: "Student Housing Market Analysis",
        date: "Fall 2026",
        description:
            "An overview of housing supply, demand, and affordability near Brown.",
        url: "/insights/student-housing",
    },
    {
        id: "energy-transition",
        title: "Energy Transition Outlook",
        date: "Spring 2026",
        description:
            "Freshman analysts examine emerging trends in renewable energy investment.",
        url: "/insights/energy-transition",
    },
    {
        id: "retail-trends",
        title: "The Future of Retail",
        date: "Fall 2025",
        description:
            "A review of changing consumer behavior and the retail industry.",
    },
];

export default function InsightsPage() {
    return (
        <main className="min-h-screen">
            <PageHeader headerTitle="Insight Papers" />
            <section className="m-10 md:m-25">
                <AccentLine color="#112F65" />
                <h2>What they are</h2>
                <p className="max-w-125">
                    Our insight papers, written by freshman insight analysts.
                    Nam imperdiet vitae quam in lobortis. Proin finibus molestie
                    libero malesuada fringilla. Donec venenatis tortor ac justo
                    ullamcorper.
                </p>
                <div className="flex flex-wrap gap-10 my-16">
                    {insights.map((insight) => (
                        <InsightCard
                            key={insight.id}
                            title={insight.title}
                            description={insight.description}
                            date={insight.date}
                            href={insight.url}
                        />
                    ))}
                </div>
            </section>
        </main>
    );
}
