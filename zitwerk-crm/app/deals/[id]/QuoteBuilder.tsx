"use client";

import { useState, useTransition } from "react";
import { saveOfferte } from "@/app/actions";
import { formatEuro } from "@/lib/format";
import { isGeldigAantal, lijnBedrag } from "@/lib/totals";
import type { Product } from "@/lib/types";
import { Totalen } from "@/components/OfferteTabel";

type BuilderLijn = { artikelnummer: string; omschrijving: string; prijs_excl_btw: number; aantal: number };

export function QuoteBuilder({
  dealId,
  producten,
  bestaandeLijnen,
}: {
  dealId: number;
  producten: Product[];
  bestaandeLijnen: BuilderLijn[];
}) {
  const [open, setOpen] = useState(false);
  const [lijnen, setLijnen] = useState<BuilderLijn[]>(bestaandeLijnen);
  const [gekozen, setGekozen] = useState(producten[0]?.artikelnummer ?? "");
  const [aantal, setAantal] = useState("1");
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, startTransition] = useTransition();

  const nieuwAantal = Number(aantal);
  const alleGeldig = lijnen.every((l) => isGeldigAantal(l.aantal));

  function voegToe() {
    const p = producten.find((x) => x.artikelnummer === gekozen);
    if (!p || !isGeldigAantal(nieuwAantal)) return;
    setFout(null);
    setLijnen((huidig) => {
      const bestaand = huidig.find((l) => l.artikelnummer === p.artikelnummer);
      if (bestaand) {
        return huidig.map((l) => (l === bestaand ? { ...l, aantal: l.aantal + nieuwAantal } : l));
      }
      return [...huidig, { ...p, aantal: nieuwAantal }];
    });
    setAantal("1");
  }

  function wijzigAantal(index: number, waarde: string) {
    setLijnen((huidig) => huidig.map((l, i) => (i === index ? { ...l, aantal: Number(waarde) } : l)));
  }

  function opslaan() {
    if (lijnen.length === 0) {
      setFout("Voeg minstens één lijn toe aan de offerte.");
      return;
    }
    if (!alleGeldig) {
      setFout("Elk aantal moet een geheel getal van minstens 1 zijn.");
      return;
    }
    startTransition(async () => {
      const res = await saveOfferte(
        dealId,
        lijnen.map((l) => ({ artikelnummer: l.artikelnummer, aantal: l.aantal })),
      );
      if (res.ok) {
        setFout(null);
        setOpen(false);
      } else {
        setFout(res.fout);
      }
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setLijnen(bestaandeLijnen);
          setFout(null);
          setOpen(true);
        }}
        className="btn-primary"
      >
        Maak offerte
      </button>
    );
  }

  return (
    <section className="card space-y-4 border-2 border-brand p-5">
      <h2 className="text-lg font-semibold">Offerte opmaken</h2>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted">Product</span>
          <select value={gekozen} onChange={(e) => setGekozen(e.target.value)} className="field">
            {producten.map((p) => (
              <option key={p.artikelnummer} value={p.artikelnummer}>
                {p.artikelnummer} — {p.omschrijving} ({formatEuro(p.prijs_excl_btw)})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted">Aantal</span>
          <input
            type="number"
            min={1}
            step={1}
            value={aantal}
            onChange={(e) => setAantal(e.target.value)}
            className={`field w-24 ${isGeldigAantal(nieuwAantal) ? "" : "border-red-500"}`}
          />
        </label>
        <button
          type="button"
          onClick={voegToe}
          disabled={!isGeldigAantal(nieuwAantal)}
          className="btn-secondary"
        >
          Toevoegen
        </button>
      </div>

      {lijnen.length === 0 ? (
        <p className="text-sm text-muted">Nog geen lijnen. Kies een product en een aantal.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-1 font-normal">Artikel</th>
              <th className="py-1 font-normal">Omschrijving</th>
              <th className="py-1 font-normal text-right">Aantal</th>
              <th className="py-1 font-normal text-right">Prijs</th>
              <th className="py-1 font-normal text-right">Bedrag</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lijnen.map((l, i) => (
              <tr key={l.artikelnummer} className="border-t">
                <td className="py-1.5 font-mono text-xs">{l.artikelnummer}</td>
                <td className="py-1.5">{l.omschrijving}</td>
                <td className="py-1.5 text-right">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={Number.isNaN(l.aantal) ? "" : l.aantal}
                    onChange={(e) => wijzigAantal(i, e.target.value)}
                    aria-label={`Aantal ${l.omschrijving}`}
                    className={`field w-20 px-2 py-1 text-right ${
                      isGeldigAantal(l.aantal) ? "" : "border-red-500"
                    }`}
                  />
                </td>
                <td className="py-1.5 text-right tabular-nums">{formatEuro(l.prijs_excl_btw)}</td>
                <td className="py-1.5 text-right tabular-nums">
                  {isGeldigAantal(l.aantal) ? formatEuro(lijnBedrag(l)) : "—"}
                </td>
                <td className="py-1.5 pl-2 text-right">
                  <button
                    type="button"
                    onClick={() => setLijnen((h) => h.filter((_, j) => j !== i))}
                    className="rounded-full px-2 py-0.5 text-xs text-red-700 hover:bg-red-50"
                  >
                    Verwijder
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <Totalen lijnen={lijnen.filter((l) => isGeldigAantal(l.aantal))} kolommen={5} extra={1} />
        </table>
      )}

      {fout && <p className="text-sm text-red-700">{fout}</p>}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={opslaan}
          disabled={bezig}
          className="btn-primary"
        >
          {bezig ? "Opslaan…" : "Offerte opslaan"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
          Annuleren
        </button>
      </div>
    </section>
  );
}
