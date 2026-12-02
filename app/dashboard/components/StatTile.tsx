import Link from "next/link";

type StatTileProps = {
  label: string;
  value: string;
  valueClassName?: string;
  href?: string;
};

export default function StatTile({
  label,
  value,
  valueClassName = "text-grc-navy",
  href,
}: StatTileProps) {
  const className = `block rounded-xl border border-t-[3px] border-grc-border border-t-grc-navy bg-white px-5.5 py-4 shadow-sm`;
  const content = (
    <>
      <p className="text-xs font-bold text-grc-muted">{label}</p>
      <p className={`mt-2 text-2xl leading-none font-bold tabular-nums sm:text-[26px] ${valueClassName}`}>{value}</p>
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
