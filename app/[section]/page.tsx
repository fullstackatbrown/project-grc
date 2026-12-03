import { notFound } from "next/navigation";
import { navigationLinks } from "../lib/navigation";
import Section from "../(main)/components/Section";
import SectionHeading from "../(main)/components/SectionHeading";
import ArrowLinks from "../(main)/home/components/ArrowLinks";

// Temporary destinations until the team adds each page's actual content.
// Explicit routes such as app/clients/page.tsx take priority over this route.
export function generateStaticParams() {
  return navigationLinks
    .filter((link) => link.href.startsWith("/") && link.href !== "/")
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
    <main className="site flex flex-1 flex-col">
      <Section>
        <SectionHeading accent="navy">{page.label}</SectionHeading>
        <p className="max-w-[450px]">This page is being built. Check back soon.</p>
        <ArrowLinks links={[{ label: "Go to the homepage", href: "/" }]} />
      </Section>
    </main>
  );
}
