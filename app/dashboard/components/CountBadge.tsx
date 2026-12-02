export default function CountBadge({ count, label }: { count: number; label?: string }) {
  return (
    <span
      aria-label={label}
      className="rounded-full bg-grc-teal-ink px-2.5 py-0.5 text-xs font-bold text-white tabular-nums"
    >
      {count}
    </span>
  );
}
