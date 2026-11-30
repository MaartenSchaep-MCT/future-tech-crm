import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { getDeal } from "@/lib/deals";
import { formatDatum, formatEuro } from "@/lib/format";
import type { Contactpersoon } from "@/lib/types";
import { Kaart } from "@/components/Kaart";
import { Laden } from "@/components/Laden";
import { StatusBadge } from "@/components/StatusBadge";
import { OfferteTabel } from "@/components/OfferteTabel";
import { AfgerondKnop } from "@/components/AfgerondKnop";
import { QuoteBuilder } from "./QuoteBuilder";
import { ReminderForm } from "./ReminderForm";
import { PageBand } from "@/components/PageBand";
import { Container } from "@/components/Container";

export default function DealPage({ params }: PageProps<"/deals/[id]">) {
  return (
    <Suspense
      fallback={
        <Container>
          <Laden />
        </Container>
      }
    >
      <Deal params={params} />
    </Suspense>
  );
}

async function Deal({ params }: { params: PageProps<"/deals/[id]">["params"] }) {
  await connection();
  const { id } = await params;
  const detail = await getDeal(Number(id));
  if (!detail) notFound();
  const { deal, bedrijf, contacten, lijnen, producten, herinneringen } = detail;

  return (
    <>
      <PageBand>
        <Link
          href="/pipeline"
          className="text-sm font-semibold text-ink/75 underline-offset-2 hover:text-ink hover:underline"
        >
          ← Pipeline
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-medium md:text-5xl">{deal.omschrijving}</h1>
          <span className="rounded-full bg-white p-0.5">
            <StatusBadge status={deal.status} />
          </span>
        </div>
        <p className="mt-1 text-lg text-ink/75">{bedrijf.naam}</p>
      </PageBand>

      <Container>
        <div className="grid gap-4 md:grid-cols-2">
          <Kaart titel="Deal">
            <Veld label="Bedrag excl. btw" waarde={formatEuro(deal.bedrag_excl_btw)} />
            <Veld label="Datum offerte" waarde={formatDatum(deal.datum_offerte)} />
            <Veld label="Laatste opvolging" waarde={formatDatum(deal.laatste_opvolging)} />
            <Veld label="Account manager" waarde={deal.account_manager} />
          </Kaart>
          <Kaart titel="Bedrijf">
            <Veld label="Naam" waarde={bedrijf.naam} />
            <Veld label="Type" waarde={bedrijf.type} />
            <Veld label="Sector" waarde={bedrijf.sector} />
            <Veld label="Gemeente" waarde={bedrijf.gemeente} />
            <Veld label="Btw-nummer" waarde={bedrijf.btw_nummer} />
          </Kaart>
        </div>

        <Kaart titel={`Herinneringen (${herinneringen.filter((h) => !h.done).length} open)`}>
          {herinneringen.length === 0 ? (
            <p className="text-sm text-muted">Geen herinneringen</p>
          ) : (
            <ul className="divide-y text-sm">
              {herinneringen.map((h) => (
                <li key={h.id} className={`flex items-center gap-3 py-1.5 ${h.done ? "text-ink/40" : ""}`}>
                  <span className="w-24 tabular-nums">{formatDatum(h.datum)}</span>
                  <span className={`flex-1 ${h.done ? "line-through" : ""}`}>{h.notitie}</span>
                  {h.done ? (
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs">afgerond</span>
                  ) : (
                    <AfgerondKnop id={h.id} />
                  )}
                </li>
              ))}
            </ul>
          )}
          <ReminderForm dealId={deal.id} />
        </Kaart>

        <div>
          {/* Remount after a save so the builder picks up the freshly saved lines. */}
          <QuoteBuilder
            key={lijnen.map((l) => l.id).join("-")}
            dealId={deal.id}
            producten={producten}
            bestaandeLijnen={lijnen.map(({ artikelnummer, omschrijving, aantal, prijs_excl_btw }) => ({
              artikelnummer,
              omschrijving,
              aantal,
              prijs_excl_btw,
            }))}
          />
        </div>

        {lijnen.length > 0 && (
          <Kaart titel="Offerte">
            <OfferteTabel lijnen={lijnen} />
          </Kaart>
        )}

        <Kaart titel={`Contactpersonen (${contacten.length})`}>
          {contacten.length === 0 ? (
            <p className="text-sm text-muted">Geen contactpersonen</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-muted">
                <tr>
                  <th className="py-1 font-normal">Naam</th>
                  <th className="py-1 font-normal">Functie</th>
                  <th className="py-1 font-normal">E-mail</th>
                  <th className="py-1 font-normal">Telefoon</th>
                  <th className="py-1 font-normal">Mailing</th>
                </tr>
              </thead>
              <tbody>
                {contacten.map((c) => (
                  <tr key={c.id} className="border-t">
                    <td className="py-1.5">
                      {c.voornaam} {c.familienaam}
                    </td>
                    <td className="py-1.5">{c.functie ?? "—"}</td>
                    <td className="py-1.5">
                      {c.email_ontbreekt ? (
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                          e-mail ontbreekt
                        </span>
                      ) : (
                        c.email
                      )}
                    </td>
                    <td className="py-1.5 whitespace-nowrap">{c.telefoon ?? "—"}</td>
                    <td className="py-1.5">
                      <Toestemming waarde={c.toestemming_mailing} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Kaart>
      </Container>
    </>
  );
}

function Veld({ label, waarde }: { label: string; waarde: string | null }) {
  return (
    <div className="flex justify-between gap-4 py-0.5 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right">{waarde || "—"}</span>
    </div>
  );
}

function Toestemming({ waarde }: { waarde: Contactpersoon["toestemming_mailing"] }) {
  const stijl = {
    ja: "bg-emerald-100 text-emerald-800",
    nee: "bg-surface text-muted",
    onbekend: "bg-amber-100 text-amber-800",
  }[waarde];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${stijl}`}>{waarde}</span>;
}
