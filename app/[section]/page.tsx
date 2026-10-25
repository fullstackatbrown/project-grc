import Link from "next/link";
import { notFound } from "next/navigation";
import { navigationLinks } from "../lib/navigation";

// Temporary destinations until the team adds each page's actual content.
// Explicit routes such as app/clients/page.tsx take priority over this route.
export function generateStaticParams() {
  return navigationLinks
    .filter((link) => link.href !== "/")
    .map((link) => ({ section: link.href.slice(1) }));
}

export default async function SectionPreview({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const page = navigationLinks.find((link) => link.href === `/${section}`);
  if (!page) notFound();

  return (
    <main className="site-preview">
      <p className="eyebrow">Brown Global Research &amp; Consulting</p>
      <h1>{page.label}</h1>
      <p className="preview-copy">This page is being built. Please check back soon.</p>
      <Link href="/">Return to Homepage</Link>
    </main>
  );
}
