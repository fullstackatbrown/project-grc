interface SectionProps {
    tone?: "white" | "surface";
    className?: string;
    children: React.ReactNode;
}

export const CONTAINER = "mx-auto w-[min(100%-32px,1200px)]";

export default function Section({ tone = "white", className = "", children }: SectionProps) {
    return (
        <section className={`py-16 lg:py-24 ${tone === "surface" ? "bg-grc-surface" : "bg-white"}`}>
            <div className={`${CONTAINER} ${className}`}>{children}</div>
        </section>
    );
}
