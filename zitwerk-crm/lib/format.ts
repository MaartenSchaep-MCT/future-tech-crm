const euro = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });
const datum = new Intl.DateTimeFormat("nl-BE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export function formatEuro(bedrag: number | string | null | undefined): string {
  return euro.format(Number(bedrag ?? 0));
}

/** Formats an ISO date (YYYY-MM-DD) as DD/MM/YYYY. */
export function formatDatum(iso: string | null | undefined): string {
  if (!iso) return "—";
  return datum.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}
