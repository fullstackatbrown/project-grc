import AccentLine, { type Accent } from "./AccentLine";

interface SectionHeadingProps {
    accent: Accent;
    align?: "start" | "center";
    children: React.ReactNode;
}

export default function SectionHeading({ accent, align = "start", children }: SectionHeadingProps) {
    return (
        <div className={align === "center" ? "flex flex-col items-center text-center" : undefined}>
            <AccentLine accent={accent} />
            <h2>{children}</h2>
        </div>
    );
}
