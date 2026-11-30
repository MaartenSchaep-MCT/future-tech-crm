export const BTW_TARIEF = 0.21;

export type Lijn = { aantal: number; prijs_excl_btw: number };

const toCents = (euro: number) => Math.round(euro * 100);

/** Line amount in euro (aantal x prijs), rounded to the cent. */
export function lijnBedrag(l: Lijn): number {
  return (l.aantal * toCents(l.prijs_excl_btw)) / 100;
}

/** Subtotal, 21% btw (rounded once on the subtotal) and total incl. btw, in euro. */
export function calcTotals(lijnen: Lijn[]): { subtotaal: number; btw: number; totaal: number } {
  const subCents = lijnen.reduce((sum, l) => sum + l.aantal * toCents(l.prijs_excl_btw), 0);
  const btwCents = Math.round(subCents * BTW_TARIEF);
  return { subtotaal: subCents / 100, btw: btwCents / 100, totaal: (subCents + btwCents) / 100 };
}

/** Quantity must be a whole number >= 1. */
export const isGeldigAantal = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1;
