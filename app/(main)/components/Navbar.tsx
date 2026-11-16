"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigationLinks } from "../..//lib/navigation";

function MembersDropdown({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div
      className="members-dropdown"
      ref={container}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="members-toggle"
        aria-expanded={open}
        aria-controls="members-links"
        onClick={() => setOpen(!open)}
      >
        Members<span className="members-chevron" aria-hidden="true" />
      </button>
      <div id="members-links" className="members-links" hidden={!open}>
        {[
          { label: "Current Members", href: "/members" },
          { label: "Apply", href: "/apply" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="GRC Brown home">
          <Image src="/brand/grc-brown.jpg" alt="GRC Brown" width={95} height={95} priority />
        </Link>
        <div className="nav-links">
          {navigationLinks.map((link) => {
            if (link.href === "/members") {
              return <MembersDropdown key={`${link.href}:${pathname}`} pathname={pathname} />;
            }
            const active = pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
        <div className="social-links" aria-label="Social media links">
          <a
            href="https://www.instagram.com/grcbrownu/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GRC Brown on Instagram (opens in a new tab)"
          >
            <Image src="/brand/instagram.png" alt="" width={21} height={21} />
          </a>
          {/* Enable LinkedIn once the client confirms the chapter's profile URL. */}
          <button type="button" disabled aria-label="LinkedIn link not yet configured" title="LinkedIn link not yet configured">
            <Image src="/brand/linkedin.png" alt="" width={22} height={21} />
          </button>
        </div>
      </nav>
    </header>
  );
}
