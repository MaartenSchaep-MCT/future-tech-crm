export type Bucket = "achterstallig" | "vandaag" | "deze_week";

/** Today's date (YYYY-MM-DD) in Europe/Brussels. */
export function todayBrussels(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(now);
}

/** Sunday (YYYY-MM-DD) of the ISO week (Mon–Sun) containing `today`. */
export function endOfWeek(today: string): string {
  const d = new Date(`${today}T00:00:00Z`);
  const dow = d.getUTCDay(); // 0 = Sunday
  d.setUTCDate(d.getUTCDate() + (dow === 0 ? 0 : 7 - dow));
  return d.toISOString().slice(0, 10);
}

/** Dashboard section for an open reminder, or null when it is after this week. */
export function bucket(datum: string, today: string): Bucket | null {
  if (datum < today) return "achterstallig";
  if (datum === today) return "vandaag";
  if (datum <= endOfWeek(today)) return "deze_week";
  return null;
}
