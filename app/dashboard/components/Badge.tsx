const TONES = {
  teal: "bg-grc-teal-tint text-grc-teal-ink",
  navy: "bg-grc-navy/8 text-grc-navy",
  slate: "bg-grc-slate/15 text-grc-navy",
  muted: "bg-grc-bg text-grc-muted",
  red: "bg-grc-red-tint text-grc-red",
};

export type BadgeTone = keyof typeof TONES;

export default function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold whitespace-nowrap ${TONES[tone]}`}>
      {children}
    </span>
  );
}
