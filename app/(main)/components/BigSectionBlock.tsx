import { ACCENT_BG, type Accent } from "./AccentLine";

interface BigSectionBlockProps {
    title: string;
    accent: Accent;
    description: string;
}

export default function BigSectionBlock({ title, accent, description }: BigSectionBlockProps) {
    return (
        <div className={`min-h-100 w-full px-4 py-4 text-white md:px-6 md:py-8 lg:px-16 lg:py-14 ${ACCENT_BG[accent]}`}>
            <h2 className="pt-22.5">{title}</h2>
            <p className="mb-8">{description}</p>
        </div>
    );
}
