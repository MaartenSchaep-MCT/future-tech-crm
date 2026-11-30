"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Dashboard", actief: (p: string) => p === "/" },
  {
    href: "/pipeline",
    label: "Pipeline",
    actief: (p: string) => p.startsWith("/pipeline") || p.startsWith("/deals"),
  },
];

/** Header links; marks the link for the current section. `pathname` null = nothing marked. */
export function NavLijst({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex items-center gap-6">
      {LINKS.map((l) => {
        const actief = pathname !== null && l.actief(pathname);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={actief ? "page" : undefined}
              className={`block border-b-[3px] py-1 font-heading text-[15px] font-semibold transition-colors ${
                actief ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Reads the URL, so it must sit inside <Suspense> (routes like /deals/[id] resolve it at request time). */
export function ActieveNav() {
  return <NavLijst pathname={usePathname()} />;
}
