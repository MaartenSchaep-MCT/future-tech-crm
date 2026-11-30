import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import { bucket, endOfWeek, todayBrussels, type Bucket } from "@/lib/dates";
import { formatDatum } from "@/lib/format";
import type { Herinnering } from "@/lib/types";
import { AfgerondKnop } from "@/components/AfgerondKnop";
import { Laden } from "@/components/Laden";
import { PageBand } from "@/components/PageBand";
import { Container } from "@/components/Container";

type DashboardHerinnering = Herinnering & {
  offertes: { omschrijving: string; bedrijven: { naam: string } | null } | null;
};

// Full class strings so Tailwind's scanner picks them up.
const SECTIES: { bucket: Bucket; id: string; titel: string; kleur: { dot: string; pill: string } }[] = [
  {
    bucket: "achterstallig",
    id: "achterstallig",
    titel: "Achterstallig",
    kleur: { dot: "bg-red-500", pill: "bg-red-50 text-red-700" },
  },
  {
    bucket: "vandaag",
    id: "vandaag",
    titel: "Vandaag",
    kleur: { dot: "bg-brand", pill: "bg-brand/25 text-ink" },
  },
  {
    bucket: "deze_week",
    id: "deze-week",
    titel: "Deze week",
    kleur: { dot: "bg-brand-blue", pill: "bg-brand-blue/20 text-ink" },
  },
];

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageBand>
            <h1 className="text-4xl font-medium md:text-5xl">Dashboard</h1>
          </PageBand>
          <Container>
            <Laden />
          </Container>
        </>
      }
    >
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const vandaag = todayBrussels();
  const { data, error } = await supabase
    .from("herinneringen")
    .select("*, offertes(omschrijving, bedrijven(naam))")
    .eq("done", false)
    .lte("datum", endOfWeek(vandaag))
    .order("datum");
  if (error) throw new Error(error.message);
  const items = (data ?? []) as DashboardHerinnering[];
  const secties = SECTIES.map((s) => ({ ...s, lijst: items.filter((h) => bucket(h.datum, vandaag) === s.bucket) }));

  return (
    <>
      <PageBand>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h1 className="text-4xl font-medium md:text-5xl">Dashboard</h1>
          <p className="text-ink/75">
            Vandaag: <span className="font-semibold text-ink">{formatDatum(vandaag)}</span>
          </p>
        </div>
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {secties.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="flex items-center justify-between rounded-[15px] bg-white/90 px-5 py-4 transition-colors hover:bg-white"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <span aria-hidden className={`size-2.5 rounded-full ${s.kleur.dot}`} />
                  {s.titel}
                </span>
                <span className="font-heading text-3xl font-medium tabular-nums">{s.lijst.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </PageBand>

      <Container>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          {secties.map((s) => (
            <section key={s.id} id={s.id} className="card scroll-mt-6 p-6">
              <h2 className="mb-3 flex items-center gap-2 text-xl font-medium">
                <span aria-hidden className={`size-2.5 rounded-full ${s.kleur.dot}`} />
                {s.titel}
                <span
                  className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${s.kleur.pill}`}
                >
                  {s.lijst.length}
                </span>
              </h2>
              {s.lijst.length === 0 ? (
                <p className="text-sm text-muted">Geen herinneringen</p>
              ) : (
                <ul className="divide-y text-sm">
                  {s.lijst.map((h) => {
                    const kop = `${h.offertes?.bedrijven?.naam ?? "—"} · ${h.offertes?.omschrijving ?? ""}`;
                    return (
                      <li key={h.id} className="flex items-start gap-3 py-3">
                        <Link href={`/deals/${h.deal_id}`} className="group min-w-0 flex-1">
                          <span className="block text-xs tabular-nums text-muted">{formatDatum(h.datum)}</span>
                          <span className="block truncate" title={kop}>
                            <span className="font-bold decoration-brand decoration-2 underline-offset-2 group-hover:underline">
                              {h.offertes?.bedrijven?.naam ?? "—"}
                            </span>
                            <span className="text-muted"> · {h.offertes?.omschrijving}</span>
                          </span>
                          <span className="mt-0.5 block text-ink/80">{h.notitie}</span>
                        </Link>
                        <div className="shrink-0">
                          <AfgerondKnop id={h.id} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
