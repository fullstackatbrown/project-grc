"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const sections = [
  {
    title: "Overview",
    links: [
      { label: "Overview", href: "/dashboard/overview" },
      { label: "Members", href: "/dashboard/members" },
      { label: "Events", href: "/dashboard/events" },
    ],
  },
  {
    title: "Operations",
    links: [
      { label: "Clients", href: "/dashboard/clients" },
      { label: "Industries", href: "/dashboard/industries" },
      { label: "Finances", href: "/dashboard/finances" },
      { label: "Milestones", href: "/dashboard/milestones" },
    ],
  },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="min-h-screen bg-grc-bg font-sans text-sm text-grc-text">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <header className="sticky top-0 z-30 flex h-18 items-center bg-grc-navy px-4 shadow-md md:px-10">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="dashboard-sidebar"
            onClick={() => setOpen(!open)}
            className="mr-2 cursor-pointer px-2 py-1.5 text-2xl leading-none text-white md:hidden"
          >
            ☰
          </button>
          <Link href="/dashboard/overview">
            <Image
              src="/brand/grc-dashboard-logo.png"
              alt="GRC Brown Logo"
              width={180}
              height={72}
              priority
              className="h-18 w-auto"
            />
          </Link>
        </div>
      </header>

      <div className="min-h-[calc(100vh-4.5rem)] md:flex">
        <aside
          id="dashboard-sidebar"
          className={`flex w-60 shrink-0 flex-col border-r border-grc-border bg-white max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:overflow-y-auto max-md:shadow-xl max-md:transition max-md:duration-200 ${
            open ? "max-md:visible max-md:translate-x-0" : "max-md:invisible max-md:-translate-x-full"
          }`}
        >
          <div className="flex justify-center border-b border-grc-border px-6 pt-7 pb-6">
            <div className="text-center">
              <div className="text-2xl leading-tight font-bold tracking-wide text-grc-navy">GRC</div>
              <div className="mt-1 text-[10px] tracking-[0.18em] text-grc-muted uppercase">
                Brown University
              </div>
              <div className="mx-auto mt-2 h-0.5 w-8 rounded-sm bg-grc-teal" />
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <div className="px-7 pt-5 pb-2 text-[10px] tracking-widest text-grc-muted uppercase">
                {section.title}
              </div>
              <nav aria-label={section.title}>
                {section.links.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center border-l-2 px-7 py-2.5 transition-colors ${
                        active
                          ? "border-grc-navy bg-grc-active font-semibold text-grc-navy"
                          : "border-transparent text-grc-muted hover:border-grc-teal hover:bg-grc-hover hover:text-grc-navy"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </aside>

        <main id="content" className="min-w-0 flex-1 overflow-x-hidden px-3.5 py-5 md:px-11 md:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
