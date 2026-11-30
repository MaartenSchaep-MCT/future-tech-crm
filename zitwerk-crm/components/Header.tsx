import Link from "next/link";
import { Suspense } from "react";
import { ActieveNav, NavLijst } from "@/components/NavLinks";

export function Header() {
  return (
    <header className="bg-white">
      <nav className="mx-auto flex h-[72px] max-w-6xl items-center gap-10 px-4">
        <Link href="/" className="font-heading text-2xl font-bold tracking-tight text-ink" aria-label="Zitwerk CRM">
          Zitwerk<span className="text-brand">.crm</span>
        </Link>
        <Suspense fallback={<NavLijst pathname={null} />}>
          <ActieveNav />
        </Suspense>
      </nav>
    </header>
  );
}
