/** Fuzzy duplicate detection for companies (bedrijven). Pure functions, no I/O. */

export type BedrijfRow = {
  id: number;
  naam: string;
  gemeente: string | null;
  btw_nummer: string | null;
  [key: string]: unknown;
};

const LEGAL_FORMS = new Set(["nv", "bv", "bvba", "vzw", "cv", "cvba", "comm", "vof", "sa", "srl"]);
const ABBREVIATIONS: Record<string, string> = { zh: "ziekenhuis" };
const TOKEN_THRESHOLD = 0.75;

/** Lowercase, strip accents/punctuation/legal forms, expand abbreviations; returns sorted unique tokens. */
export function normalizeName(naam: string): string[] {
  const cleaned = naam
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " en ")
    .replace(/\./g, "") // N.V. -> nv
    .replace(/[^a-z0-9]+/g, " ");
  const tokens = cleaned
    .split(" ")
    .filter(Boolean)
    .map((t) => ABBREVIATIONS[t] ?? t)
    .filter((t) => !LEGAL_FORMS.has(t));
  return [...new Set(tokens)].sort();
}

export function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

function tokenSimilarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

/** True when every token of the shorter name has a close match in the other name. */
export function namesMatch(a: string, b: string): boolean {
  let ta = normalizeName(a);
  let tb = normalizeName(b);
  if (ta.length === 0 || tb.length === 0) return false;
  if (ta.length > tb.length) [ta, tb] = [tb, ta];
  return ta.every((t) => tb.some((u) => tokenSimilarity(t, u) >= TOKEN_THRESHOLD));
}

const sameGemeente = (a: BedrijfRow, b: BedrijfRow) =>
  !!a.gemeente && !!b.gemeente && a.gemeente.trim().toLowerCase() === b.gemeente.trim().toLowerCase();

const isEmpty = (v: unknown) => v === null || v === undefined || v === "";

/** Which of two duplicates to keep: the one with a btw_nummer, else the lower id. */
function pickKeeper(a: BedrijfRow, b: BedrijfRow): BedrijfRow {
  const aBtw = !isEmpty(a.btw_nummer);
  const bBtw = !isEmpty(b.btw_nummer);
  if (aBtw !== bBtw) return aBtw ? a : b;
  return a.id < b.id ? a : b;
}

/** Returns a map duplicateId -> keptId. Chains are resolved to the final keeper. */
export function findDuplicates(bedrijven: BedrijfRow[]): Map<number, number> {
  const dupToKeep = new Map<number, number>();
  const sorted = [...bedrijven].sort((x, y) => x.id - y.id);
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i];
      const b = sorted[j];
      if (dupToKeep.has(a.id) || dupToKeep.has(b.id)) continue;
      if (!sameGemeente(a, b) || !namesMatch(a.naam, b.naam)) continue;
      const keep = pickKeeper(a, b);
      const dup = keep === a ? b : a;
      dupToKeep.set(dup.id, keep.id);
    }
  }
  return dupToKeep;
}

/** Returns the deduplicated company list; keepers get empty fields filled from their duplicates. */
export function mergeDuplicates(bedrijven: BedrijfRow[], dupToKeep: Map<number, number>): BedrijfRow[] {
  const byId = new Map(bedrijven.map((b) => [b.id, { ...b }]));
  for (const [dupId, keepId] of dupToKeep) {
    const dup = byId.get(dupId);
    const keep = byId.get(keepId);
    if (!dup || !keep) continue;
    for (const [k, v] of Object.entries(dup)) {
      if (isEmpty(keep[k]) && !isEmpty(v)) keep[k] = v;
    }
  }
  return [...byId.values()].filter((b) => !dupToKeep.has(b.id));
}
