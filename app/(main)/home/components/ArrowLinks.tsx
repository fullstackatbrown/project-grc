import Link from "next/link";
import type { HomeLink } from "../data";

export default function ArrowLinks({ links }: { links: HomeLink[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-y-3">
      {links.map((link) => (
        <li key={link.href} className="min-w-[260px] last:min-w-0">
          <Link
            href={link.href}
            className="group inline-flex items-center gap-3 text-base leading-[1.5] font-bold tracking-[0.03em] text-grc-text transition-colors hover:text-grc-teal-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grc-teal-dark"
          >
            {link.label}
            <span
              aria-hidden="true"
              className="h-[7.364px] w-[20.5px] rotate-180 bg-current transition-[translate] group-hover:translate-x-1 [mask:url(/home/arrow.svg)_center/100%_100%_no-repeat]"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
