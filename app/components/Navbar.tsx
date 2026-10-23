"use client";

import Link from "next/link";
import Image from "next/image";
import { Inter } from "next/font/google";
import { usePathname } from "next/navigation";
import { navigationLinks } from "../lib/navigation";

const inter = Inter({ subsets: ["latin"], weight: "600" });

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <nav className={`site-nav ${inter.className}`} aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="GRC Brown home">
          <Image src="/brand/grc-brown.jpg" alt="GRC Brown" width={95} height={95} priority />
        </Link>
        <div className="nav-links">
          {navigationLinks.map((link) => {
            const active = pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));

            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? "active" : undefined}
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
