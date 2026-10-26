import Link from "next/link";

export default function Home() {
  return (
    <main id="top" className="site-preview">
      <p className="eyebrow">Brown Global Research &amp; Consulting</p>
      <h1>Research that moves ideas forward.</h1>
      <p className="preview-copy">A shared preview for the GRC team. The pages and content will be added as each project area is built.</p>
      <div className="preview-links" aria-label="Planned site sections">
        <Link href="/clients">Explore our clients <span aria-hidden="true">↗</span></Link>
        <Link href="/insights">Read our insights <span aria-hidden="true">↗</span></Link>
      </div>
    </main>
  );
}
