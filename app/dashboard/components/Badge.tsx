const TONES = {
  teal: "bg-grc-teal-tint text-grc-teal-ink ring-grc-teal-ink/25",
  navy: "bg-white text-grc-navy ring-grc-navy/25",
  slate: "bg-white text-grc-navy ring-grc-slate/40",
  muted: "bg-white text-grc-muted ring-grc-muted/30",
  red: "bg-grc-red-tint text-grc-red ring-grc-red/30",
};

export type BadgeTone = keyof typeof TONES;

export default function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold whitespace-nowrap ring-1 ring-inset ${TONES[tone]}`}>
      {children}
    </span>
  );
}
