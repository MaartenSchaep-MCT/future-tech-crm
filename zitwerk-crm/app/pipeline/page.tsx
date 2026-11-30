import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import { formatEuro } from "@/lib/format";
import { STATUSSEN, STATUS_LABEL, isStatus, type Offerte, type Status } from "@/lib/types";
import { Laden } from "@/components/Laden";
import { StatusBadge } from "@/components/StatusBadge";
import { PageBand } from "@/components/PageBand";
import { Container } from "@/components/Container";

type Deal = Offerte & { bedrijven: { naam: string } | null };

export default function PipelinePage({ searchParams }: PageProps<"/pipeline">) {
  return (
    <Suspense
      fallback={
        <>
          <PageBand>
            <h1 className="text-4xl font-medium md:text-5xl">Pipeline</h1>
          </PageBand>
          <Container>
            <Laden />
          </Container>
        </>
      }
    >
      <Pipeline searchParams={searchParams} />
    </Suspense>
  );
}

async function Pipeline({ searchParams }: { searchParams: PageProps<"/pipeline">["searchParams"] }) {
  await connection();
  const { status } = await searchParams;
  const filter: Status | null = isStatus(status) ? status : null;

  let query = supabase.from("offertes").select("*, bedrijven(naam)").order("datum_offerte", { ascending: false });
  if (filter) query = query.eq("status", filter);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const deals = (data ?? []) as Deal[];

  const groepen = (filter ? [filter] : STATUSSEN).map((s) => {
    const items = deals.filter((d) => d.status === s);
    return { status: s, items, totaal: items.reduce((sum, d) => sum + Number(d.bedrag_excl_btw), 0) };
  });

  return (
    <>
      <PageBand>
        <h1 className="text-4xl font-medium md:text-5xl">Pipeline</h1>
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filter op status">
          <FilterChip href="/pipeline" actief={!filter} label="Alle" />
          {STATUSSEN.map((s) => (
            <FilterChip key={s} href={`/pipeline?status=${s}`} actief={filter === s} label={STATUS_LABEL[s]} />
          ))}
        </nav>
      </PageBand>

      <Container>
        {groepen.map((g) => (
          <section key={g.status} className="card overflow-hidden">
            <header className="flex items-center justify-between px-6 pt-5 pb-2">
              <div className="flex items-center gap-2">
                <StatusBadge status={g.status} />
                <span className="text-sm text-muted">{g.items.length} deals</span>
              </div>
              <span className="text-sm font-semibold tabular-nums">{formatEuro(g.totaal)}</span>
            </header>
            {g.items.length === 0 ? (
              <p className="px-6 pb-5 text-sm text-muted">Geen deals</p>
            ) : (
              <table className="mb-3 w-full text-sm">
                <thead className="text-left text-muted">
                  <tr>
                    <th className="px-6 py-2 font-normal">Bedrijf</th>
                    <th className="px-6 py-2 font-normal">Omschrijving</th>
                    <th className="px-6 py-2 font-normal text-right">Bedrag excl. btw</th>
                    <th className="px-6 py-2 font-normal">Account manager</th>
                  </tr>
                </thead>
                <tbody>
                  {g.items.map((d) => (
                    <tr key={d.id} className="border-t hover:bg-surface">
                      <td className="px-6 py-2">
                        <Link
                          href={`/deals/${d.id}`}
                          className="font-semibold text-ink decoration-brand decoration-2 underline-offset-2 hover:underline"
                        >
                          {d.bedrijven?.naam ?? "—"}
                        </Link>
                      </td>
                      <td className="px-6 py-2">
                        <Link
                          href={`/deals/${d.id}`}
                          className="decoration-brand decoration-2 underline-offset-2 hover:underline"
                        >
                          {d.omschrijving}
                        </Link>
                      </td>
                      <td className="px-6 py-2 text-right tabular-nums">{formatEuro(d.bedrag_excl_btw)}</td>
                      <td className="px-6 py-2">{d.account_manager ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}
      </Container>
    </>
  );
}

function FilterChip({ href, actief, label }: { href: string; actief: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
        actief ? "bg-ink text-white" : "bg-white/90 text-ink hover:bg-white"
      }`}
    >
      {label}
    </Link>
  );
}
