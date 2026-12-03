import Link from "next/link";

export default function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-xs font-bold text-grc-teal-ink transition-colors hover:text-grc-navy">
      {children}
    </Link>
  );
}
