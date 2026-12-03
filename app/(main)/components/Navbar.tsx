import Link from "next/link";
import Image from "next/image";
import { navigationLinks } from "../../lib/navigation";
import NavMenu from "./NavMenu";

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
                            className="text-grc-text hover:text-grc-teal-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grc-teal-dark"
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