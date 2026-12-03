"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { isActive, type NavLink } from "../../lib/navigation";

const item =
    "relative whitespace-nowrap py-2 text-lg font-light tracking-[0.03em] md:py-0 md:text-xl " +
    "hover:text-grc-teal-dark aria-[current=page]:text-grc-teal-dark " +
    "after:absolute after:-inset-x-1.5 after:-bottom-1 after:h-[3px] after:rounded-sm after:bg-grc-teal-light " +
    "after:opacity-0 hover:after:opacity-100 aria-[current=page]:after:opacity-100";

export default function NavMenu({
    links,
    children,
}: {
    links: NavLink[];
    children?: ReactNode;
}) {
    const pathname = usePathname();
    const [open, setOpen] = useState<string | null>(null);
    const close = () => setOpen(null);
    const toggle = (id: string) => setOpen(open === id ? null : id);

    return (
        <div
            className="contents"
            onKeyDown={(e) => e.key === "Escape" && close()}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) close();
            }}
        >
            <button
                type="button"
                className="ms-auto p-2 md:hidden"
                aria-label="Menu"
                aria-expanded={open === "nav"}
                aria-controls="primary-menu"
                onClick={() => toggle("nav")}
            >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
            </button>

            <div
                id="primary-menu"
                className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-t border-grc-border bg-white px-4 py-4 md:static md:ms-auto md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:p-0 lg:gap-9`}
            >
                {links.map((link) => {
                    const isInternal = link.href.startsWith("/");
                    const current = isInternal && isActive(pathname, link.href) ? "page" : undefined;
                    if (!link.children)
                        return (
                            isInternal ? (
                                <Link key={link.href} href={link.href} className={item} aria-current={current} onClick={close}>
                                    {link.label}
                                </Link>
                            ) : (
                                <a key={link.href} href={link.href} className={item} onClick={close}>
                                    {link.label}
                                </a>
                            )
                        );
                    return (
                        <div key={link.href} className="relative">
                            <button
                                type="button"
                                className={`${item} inline-flex items-center gap-2`}
                                aria-current={current}
                                aria-expanded={open === link.href}
                                aria-controls={`${link.href.slice(1)}-menu`}
                                onClick={() => toggle(link.href)}
                            >
                                {link.label}
                                <svg viewBox="0 0 12 12" className={`size-2.5 ${open === link.href ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                    <path d="m2 4 4 4 4-4" />
                                </svg>
                            </button>
                            <div
                                id={`${link.href.slice(1)}-menu`}
                                hidden={open !== link.href}
                                className="flex flex-col pl-4 md:absolute md:top-full md:right-0 md:mt-3 md:w-48 md:border md:border-grc-border md:bg-white md:p-1.5"
                            >
                                {link.children.map((child) => (
                                    <Link
                                        key={child.href}
                                        href={child.href}
                                        className="px-3 py-2.5 font-light hover:bg-grc-teal-tint hover:text-grc-teal-dark aria-[current=page]:text-grc-teal-dark"
                                        aria-current={pathname === child.href ? "page" : undefined}
                                        onClick={close}
                                    >
                                        {child.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    );
                })}
                {children}
            </div>
        </div>
    );
}