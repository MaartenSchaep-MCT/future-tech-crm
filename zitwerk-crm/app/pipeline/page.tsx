import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import { formatEuro } from "@/lib/format";
import { STATUSSEN, STATUS_LABEL, isStatus, type Offerte, type Status } from "@/lib/types";
import { Laden } from "@/components/Laden";
import { StatusBadge } from "@/components/StatusBadge";

type Deal = Offerte & { bedrijven: { naam: string } | null };

export default function PipelinePage({ searchParams }: PageProps<"/pipeline">) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Pipeline</h1>
      <Suspense fallback={<Laden />}>
        <Pipeline searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Pipeline({ searchParams }: { searchParams: PageProps<"/pipeline">["searchParams"] }) {
  await connection();
  const { status } = await searchParams;
  const filter: Status | null = isStatus(status) ? status : null;

  let query = supabase
    .from("offertes")
    .select("*, bedrijven(naam)")
    .order("datum_offerte", { ascending: false });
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
      <nav className="flex flex-wrap gap-2" aria-label="Filter op status">
        <FilterChip href="/pipeline" actief={!filter} label="Alle" />
        {STATUSSEN.map((s) => (
          <FilterChip key={s} href={`/pipeline?status=${s}`} actief={filter === s} label={STATUS_LABEL[s]} />
        ))}
      </nav>

      {groepen.map((g) => (
        <section key={g.status} className="rounded-lg border bg-white">
          <header className="flex items-center justify-between border-b px-4 py-2">
            <div className="flex items-center gap-2">
              <StatusBadge status={g.status} />
              <span className="text-sm text-zinc-500">{g.items.length} deals</span>
            </div>
            <span className="text-sm font-medium">{formatEuro(g.totaal)}</span>
          </header>
          {g.items.length === 0 ? (
            <p className="px-4 py-3 text-sm text-zinc-500">Geen deals</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-zinc-500">
                <tr>
                  <th className="px-4 py-2 font-normal">Bedrijf</th>
                  <th className="px-4 py-2 font-normal">Omschrijving</th>
                  <th className="px-4 py-2 font-normal text-right">Bedrag excl. btw</th>
                  <th className="px-4 py-2 font-normal">Account manager</th>
                </tr>
              </thead>
              <tbody>
                {g.items.map((d) => (
                  <tr key={d.id} className="border-t hover:bg-zinc-50">
                    <td className="px-4 py-2">
                      <Link href={`/deals/${d.id}`} className="font-medium text-blue-700 hover:underline">
                        {d.bedrijven?.naam ?? "—"}
                      </Link>
                    </td>
                    <td className="px-4 py-2">
                      <Link href={`/deals/${d.id}`} className="hover:underline">
                        {d.omschrijving}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatEuro(d.bedrag_excl_btw)}</td>
                    <td className="px-4 py-2">{d.account_manager ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}
    </>
  );
}

function FilterChip({ href, actief, label }: { href: string; actief: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 text-sm ${
        actief ? "border-zinc-900 bg-zinc-900 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100"
      }`}
    >
      {label}
    </Link>
  );
}
