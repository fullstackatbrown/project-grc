import { Cormorant_Garamond, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { summarizeIndustries, type ClientIndustry } from "@/app/lib/industries";
import styles from "./industries.module.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"], weight: "600", variable: "--industries-display",
});
const bodyFont = IBM_Plex_Sans({
  subsets: ["latin"], weight: ["400", "500", "600"], variable: "--industries-body",
});
const monoFont = IBM_Plex_Mono({
  subsets: ["latin"], weight: "400", variable: "--industries-mono",
});

export default function IndustriesPanel({ clients }: { clients: readonly ClientIndustry[] }) {
  const industries = summarizeIndustries(clients);

  return (
    <main className={`${styles.page} ${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}>
      <h1 className={styles.heading}>Industries</h1>
      <section aria-labelledby="sectors-heading" className={styles.panel}>
        <header className={styles.panelHeader}>
          <h2 id="sectors-heading" className={styles.panelTitle}>Sectors We&apos;ve Served</h2>
        </header>
        {industries.length > 0 ? (
          <ul className={styles.grid}>
            {industries.map(({ name, icon, count }) => (
              <li key={name} className={styles.card}>
                <span aria-hidden="true" className={styles.icon}>{icon}</span>
                <h3 className={styles.name}>{name}</h3>
                <p className={styles.count}>{count} {count === 1 ? "client" : "clients"}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Add clients with industry tags to see sectors here.</p>
        )}
      </section>
    </main>
  );
}
