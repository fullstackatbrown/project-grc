import Link from "next/link";

type StatTileProps = {
  label: string;
  value: string;
  subtitle?: string;
  valueClassName?: string;
  href?: string;
  edge?: boolean;
};

export default function StatTile({
  label,
  value,
  subtitle,
  valueClassName = "text-grc-navy",
  href,
  edge = true,
}: StatTileProps) {
  const className = `block rounded-xl border border-grc-border bg-white px-5.5 py-4 shadow-sm ${edge ? "border-t-[3px] border-t-grc-navy" : ""}`;
  const content = (
    <>
      <p className="text-xs font-bold text-grc-muted">{label}</p>
      <p className={`mt-2 text-2xl leading-none font-bold tabular-nums sm:text-[26px] ${valueClassName}`}>{value}</p>
      {subtitle && <p className="mt-1 text-[11px] text-grc-muted">{subtitle}</p>}
    </>
  );

  if (!href) return <div className={className}>{content}</div>;

  return (
    <Link
      href={href}
      className={`${className} transition-colors hover:bg-grc-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal-dark`}
    >
      {content}
    </Link>
  );
}
