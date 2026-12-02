import { ACCENT_BG, type Accent } from "./AccentLine";

interface SmallSectionBlockProps {
    title: string;
    accent: Accent;
    description: string;
}

export default function SmallSectionBlock({ title, accent, description }: SmallSectionBlockProps) {
    return (
        <div className="w-full">
            <div className={`flex min-h-[200px] w-full items-center justify-center ${ACCENT_BG[accent]}`}>
                <h3 className="text-white">{title}</h3>
            </div>
            <p className="mt-10">{description}</p>
        </div>
    );
}
