import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import { bucket, endOfWeek, todayBrussels, type Bucket } from "@/lib/dates";
import { formatDatum } from "@/lib/format";
import type { Herinnering } from "@/lib/types";
import { AfgerondKnop } from "@/components/AfgerondKnop";
import { Laden } from "@/components/Laden";

type DashboardHerinnering = Herinnering & {
  offertes: { omschrijving: string; bedrijven: { naam: string } | null } | null;
};

// Full class strings so Tailwind's scanner picks them up.
const SECTIES: { bucket: Bucket; titel: string; kleur: { dot: string; pill: string } }[] = [
  {
    bucket: "achterstallig",
    titel: "Achterstallig",
    kleur: { dot: "bg-red-500", pill: "bg-red-50 text-red-700" },
  },
  {
    bucket: "vandaag",
    titel: "Vandaag",
    kleur: { dot: "bg-amber-500", pill: "bg-amber-50 text-amber-700" },
  },
  {
    bucket: "deze_week",
    titel: "Deze week",
    kleur: { dot: "bg-sky-500", pill: "bg-sky-50 text-sky-700" },
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<Laden />}>
        <Herinneringen />
      </Suspense>
    </div>
  );
}

async function Herinneringen() {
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

  return (
    <>
      <p className="text-sm text-zinc-500">Vandaag: {formatDatum(vandaag)}</p>
      {SECTIES.map((s) => {
        const lijst = items.filter((h) => bucket(h.datum, vandaag) === s.bucket);
        return (
          <section key={s.bucket} className="rounded-lg border bg-white p-4">
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <span aria-hidden className={`size-2 rounded-full ${s.kleur.dot}`} />
              {s.titel}
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${s.kleur.pill}`}>
                {lijst.length}
              </span>
            </h2>
            {lijst.length === 0 ? (
              <p className="text-sm text-zinc-500">Geen herinneringen</p>
            ) : (
              <ul className="divide-y text-sm">
                {lijst.map((h) => (
                  <li key={h.id} className="flex items-start gap-4 py-2">
                    <span className="w-24 shrink-0 pt-px tabular-nums text-zinc-500">{formatDatum(h.datum)}</span>
                    <Link href={`/deals/${h.deal_id}`} className="group min-w-0 flex-1">
                      <span className="block truncate">
                        <span className="font-medium group-hover:underline">
                          {h.offertes?.bedrijven?.naam ?? "—"}
                        </span>
                        <span className="text-zinc-500"> · {h.offertes?.omschrijving}</span>
                      </span>
                      <span className="block text-zinc-600">{h.notitie}</span>
                    </Link>
                    <div className="ml-auto shrink-0">
                      <AfgerondKnop id={h.id} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}
