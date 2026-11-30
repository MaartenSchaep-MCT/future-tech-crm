import { test } from "node:test";
import assert from "node:assert/strict";
import { readCsv } from "./csv";
import { findDuplicates, mergeDuplicates, namesMatch, normalizeName, type BedrijfRow } from "./dedupe";

const bedrijven: BedrijfRow[] = readCsv("zitwerk-bedrijven.csv").map((r) => ({
  ...r,
  id: Number(r.id),
  naam: r.naam,
  gemeente: r.gemeente || null,
  btw_nummer: r.btw_nummer || null,
}));

test("normalizeName strips legal forms, punctuation and expands ZH", () => {
  assert.deepEqual(normalizeName("Delta Logistics N.V."), ["delta", "logistics"]);
  assert.deepEqual(normalizeName("Architecten Dewaele & Co"), ["architecten", "co", "dewaele", "en"]);
  assert.deepEqual(normalizeName("ZH Sint-Elooi"), ["elooi", "sint", "ziekenhuis"]);
});

test("namesMatch handles spelling variants", () => {
  assert.ok(namesMatch("Delta Logistiek NV", "Delta Logistics N.V."));
  assert.ok(namesMatch("Technova Software BV", "Technova Software"));
  assert.ok(!namesMatch("Delta Logistiek NV", "Technova Software BV"));
});

test("real CSV yields exactly the four known duplicates", () => {
  const dups = findDuplicates(bedrijven);
  assert.deepEqual(
    Object.fromEntries([...dups].sort((a, b) => a[0] - b[0])),
    { 31: 1, 32: 5, 33: 8, 34: 22 },
  );
});

test("mergeDuplicates drops duplicates and fills empty fields", () => {
  const rows: BedrijfRow[] = [
    { id: 1, naam: "Acme NV", gemeente: "Gent", btw_nummer: "BE1", sector: "" },
    { id: 2, naam: "Acme", gemeente: "Gent", btw_nummer: null, sector: "IT" },
  ];
  const merged = mergeDuplicates(rows, findDuplicates(rows));
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, 1);
  assert.equal(merged[0].sector, "IT");
});
