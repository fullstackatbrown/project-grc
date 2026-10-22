import AccentLine from "../components/AccentLine";
import PageHeader from "../components/PageHeader";

export default function News() {
    return (
        <main className="min-h-screen">
            <PageHeader headerTitle="Publications" />
            <section className="m-25">
                <AccentLine color="#112F65" />
                <h2>Insight Papers</h2>
                <p className="max-w-125">
                    Our insight papers, written by freshman insight analysts,
                    form the bulk of our publications. These papers cover a wide
                    range of topics and industries, providing valuable
                    information on many things.
                </p>
            </section>
        </main>
    );
}
