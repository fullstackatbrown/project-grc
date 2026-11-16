import Link from "next/link";
import Image from "next/image";
<<<<<<< HEAD:app/components/Navbar.tsx
import { navigationLinks } from "../lib/navigation";
import NavMenu from "./NavMenu";
=======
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
>>>>>>> 624b5c3189e873bab2d8e51eb5273960b8f9dfa2:app/(main)/components/Navbar.tsx

export default function Navbar() {
    return (
        <header className="sticky top-0 z-50 bg-white">
            <nav
                className="relative mx-auto flex min-h-20 items-center px-4 md:min-h-24 md:px-8"
                aria-label="Main navigation"
            >
                <Link href="/" aria-label="GRC Brown home" className="shrink-0">
                    <Image
                        src="/brand/grc-brown.jpg"
                        alt="GRC Brown"
                        width={95}
                        height={95}
                        sizes="(min-width: 768px) 96px, 64px"
                        className="size-16 object-contain md:size-24"
                        priority
                    />
                </Link>
                <NavMenu links={navigationLinks}>
                    <div className="flex items-center gap-6 py-2 md:ms-6 md:py-0 lg:ms-12">
                        <a
                            href="https://www.instagram.com/grcbrownu/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GRC Brown on Instagram (opens in a new tab)"
                            className="text-black hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="size-6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect x="3" y="3" width="18" height="18" rx="5" />
                                <circle cx="12" cy="12" r="4" />
                                <circle cx="17.5" cy="6.5" r=".5" fill="currentColor" />
                            </svg>
                        </a>
                        {/* TODO: add a LinkedIn link here once the client confirms the chapter's profile URL. */}
                    </div>
                </NavMenu>
            </nav>
        </header>
    );
}
