import { test } from "node:test";
import assert from "node:assert/strict";
import { formatEuro, formatDatum } from "./format";

// nl-BE uses narrow/normal no-break spaces; normalise for comparison.
const norm = (s: string) => s.replace(/[  ]/g, " ");

test("formatEuro uses nl-BE euro format", () => {
  assert.equal(norm(formatEuro(9028)), "€ 9.028,00");
  assert.equal(norm(formatEuro("1895.88")), "€ 1.895,88");
});

test("formatDatum formats ISO date", () => {
  assert.equal(formatDatum("2026-06-18"), "18/06/2026");
  assert.equal(formatDatum(null), "—");
});
