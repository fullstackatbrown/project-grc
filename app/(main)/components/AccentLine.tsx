export type Accent = "navy" | "maroon" | "brown" | "steel" | "teal";

export const ACCENT_BG: Record<Accent, string> = {
    navy: "bg-grc-navy",
    maroon: "bg-grc-maroon",
    brown: "bg-grc-brown",
    steel: "bg-grc-steel",
    teal: "bg-grc-teal",
};

interface AccentLineProps {
    accent: Accent;
}

export default function AccentLine({ accent }: AccentLineProps) {
    return <div className={`mb-8 h-1 w-25 md:mb-15 ${ACCENT_BG[accent]}`} />;
}
