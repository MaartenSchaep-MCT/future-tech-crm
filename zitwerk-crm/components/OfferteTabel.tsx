import { formatEuro } from "@/lib/format";
import { calcTotals, lijnBedrag, type Lijn } from "@/lib/totals";

export type TabelLijn = { artikelnummer: string; omschrijving: string; aantal: number; prijs_excl_btw: number };

/** Read-only quote lines + subtotal / btw / total. */
export function OfferteTabel({ lijnen }: { lijnen: TabelLijn[] }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-zinc-500">
        <tr>
          <th className="py-1 font-normal">Artikel</th>
          <th className="py-1 font-normal">Omschrijving</th>
          <th className="py-1 font-normal text-right">Aantal</th>
          <th className="py-1 font-normal text-right">Prijs</th>
          <th className="py-1 font-normal text-right">Bedrag</th>
        </tr>
      </thead>
      <tbody>
        {lijnen.map((l, i) => (
          <tr key={i} className="border-t">
            <td className="py-1.5 font-mono text-xs">{l.artikelnummer}</td>
            <td className="py-1.5">{l.omschrijving}</td>
            <td className="py-1.5 text-right tabular-nums">{l.aantal}</td>
            <td className="py-1.5 text-right tabular-nums">{formatEuro(l.prijs_excl_btw)}</td>
            <td className="py-1.5 text-right tabular-nums">{formatEuro(lijnBedrag(l))}</td>
          </tr>
        ))}
      </tbody>
      <Totalen lijnen={lijnen} kolommen={5} />
    </table>
  );
}

/** Totals footer; the amount sits in column `kolommen`, followed by `extra` empty columns. */
export function Totalen({ lijnen, kolommen, extra = 0 }: { lijnen: Lijn[]; kolommen: number; extra?: number }) {
  const t = calcTotals(lijnen);
  const rij = (label: string, bedrag: number, vet = false) => (
    <tr className={vet ? "font-semibold" : ""}>
      <td colSpan={kolommen - 1} className="py-1 text-right text-zinc-600">
        {label}
      </td>
      <td className="py-1 text-right tabular-nums">{formatEuro(bedrag)}</td>
      {extra > 0 && <td colSpan={extra} />}
    </tr>
  );
  return (
    <tfoot className="border-t-2">
      {rij("Subtotaal excl. btw", t.subtotaal)}
      {rij("Btw 21%", t.btw)}
      {rij("Totaal incl. btw", t.totaal, true)}
    </tfoot>
  );
}
