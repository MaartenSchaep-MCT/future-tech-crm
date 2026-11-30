/**
 * Seeds Supabase from ../data/*.csv. Re-runnable: wipes all tables first.
 * Run with: npm run seed
 */
import { supabase } from "../lib/supabase";
import { readCsv, orNull } from "../lib/csv";
import { findDuplicates, mergeDuplicates, type BedrijfRow } from "../lib/dedupe";

const CLOSED = new Set(["gewonnen", "verloren"]);

class SeedError extends Error {}

function fail(step: string, error: { message?: string; code?: string; hint?: string | null }): never {
  let msg = `✖ Fout bij ${step}: ${error.message ?? error.code}`;
  if (error.hint) msg += `\n  hint: ${error.hint}`;
  if (error.code === "PGRST205" || error.code === "42501") {
    msg += "\n  Is supabase/migrations/0001_init.sql uitgevoerd in de SQL Editor?";
  }
  throw new SeedError(msg);
}

async function wipe() {
  // Child -> parent. supabase-js requires a filter on delete.
  for (const table of ["herinneringen", "offerte_lijnen", "offertes", "contactpersonen", "bedrijven"]) {
    const { error } = await supabase.from(table).delete().gte("id", 0);
    if (error) fail(`leegmaken ${table}`, error);
  }
  const { error } = await supabase.from("producten").delete().neq("artikelnummer", "");
  if (error) fail("leegmaken producten", error);
}

async function insert(table: string, rows: object[]) {
  if (rows.length === 0) return;
  const { error } = await supabase.from(table).insert(rows);
  if (error) fail(`invoegen ${table}`, error);
}

async function count(table: string): Promise<number> {
  const { count, error } = await supabase.from(table).select("*", { count: "exact" }).limit(0);
  if (error) fail(`tellen ${table}`, error);
  return count ?? 0;
}

async function main() {
  // --- Read CSVs ---
  const bedrijvenRaw = readCsv("zitwerk-bedrijven.csv");
  const contactenRaw = readCsv("zitwerk-contactpersonen.csv");
  const offertesRaw = readCsv("zitwerk-offertes.csv");
  const productenRaw = readCsv("zitwerk-producten.csv");

  // --- Companies: dedupe ---
  const bedrijven: BedrijfRow[] = bedrijvenRaw.map((r) => ({
    id: Number(r.id),
    naam: r.naam,
    type: orNull(r.type),
    sector: orNull(r.sector),
    gemeente: orNull(r.gemeente),
    btw_nummer: orNull(r.btw_nummer),
    account_manager: orNull(r.account_manager),
    bron: orNull(r.bron),
    aangemaakt_op: orNull(r.aangemaakt_op),
  }));
  const dupToKeep = findDuplicates(bedrijven);
  const bedrijvenClean = mergeDuplicates(bedrijven, dupToKeep);
  const relink = (id: number) => dupToKeep.get(id) ?? id;
  const relinked = new Map<number, { contacts: number; deals: number }>(
    [...dupToKeep.keys()].map((id) => [id, { contacts: 0, deals: 0 }]),
  );

  // --- Contacts: relink, null emails, consent ---
  const contacten = contactenRaw.map((r) => {
    const origBedrijf = Number(r.bedrijf_id);
    if (dupToKeep.has(origBedrijf)) relinked.get(origBedrijf)!.contacts++;
    const consent = (r.toestemming_mailing ?? "").toLowerCase();
    return {
      id: Number(r.id),
      bedrijf_id: relink(origBedrijf),
      voornaam: orNull(r.voornaam),
      familienaam: orNull(r.familienaam),
      functie: orNull(r.functie),
      email: orNull(r.email),
      telefoon: orNull(r.telefoon),
      toestemming_mailing: consent === "ja" || consent === "nee" ? consent : "onbekend",
    };
  });

  // --- Deals: relink ---
  const offertes = offertesRaw.map((r) => {
    const origBedrijf = Number(r.bedrijf_id);
    if (dupToKeep.has(origBedrijf)) relinked.get(origBedrijf)!.deals++;
    return {
      id: Number(r.id),
      bedrijf_id: relink(origBedrijf),
      omschrijving: r.omschrijving,
      bedrag_excl_btw: Number(r.bedrag_excl_btw || 0),
      status: r.status,
      datum_offerte: orNull(r.datum_offerte),
      laatste_opvolging: orNull(r.laatste_opvolging),
      account_manager: orNull(r.account_manager),
    };
  });

  // --- Reminders from laatste_opvolging ---
  const herinneringen = offertes
    .filter((o) => o.laatste_opvolging)
    .map((o) => ({
      deal_id: o.id,
      datum: o.laatste_opvolging!,
      notitie: `Opvolgen: ${o.omschrijving}`,
      done: CLOSED.has(o.status),
    }));

  const producten = productenRaw.map((r) => ({
    artikelnummer: r.artikelnummer,
    omschrijving: r.omschrijving,
    prijs_excl_btw: Number(r.prijs_excl_btw),
  }));

  // --- Write ---
  await wipe();
  await insert("producten", producten);
  await insert("bedrijven", bedrijvenClean);
  await insert("contactpersonen", contacten);
  await insert("offertes", offertes);
  await insert("herinneringen", herinneringen);

  // --- Report ---
  const byId = new Map(bedrijven.map((b) => [b.id, b]));
  const missingEmail = contacten.filter((c) => !c.email);
  const unknownConsent = contacten.filter((c) => c.toestemming_mailing === "onbekend");

  console.log("\n=== Zitwerk opkuisrapport ===\n");
  console.log(`Dubbele bedrijven samengevoegd: ${dupToKeep.size}`);
  for (const [dupId, keepId] of dupToKeep) {
    const r = relinked.get(dupId)!;
    console.log(
      `  #${dupId} "${byId.get(dupId)?.naam}" → #${keepId} "${byId.get(keepId)?.naam}"` +
        ` (${r.contacts} contactpersonen, ${r.deals} offertes herkoppeld)`,
    );
  }
  console.log(`\nContactpersonen zonder e-mail: ${missingEmail.length}`);
  for (const c of missingEmail) {
    console.log(`  #${c.id} ${c.voornaam} ${c.familienaam} (bedrijf #${c.bedrijf_id} ${byId.get(c.bedrijf_id)?.naam})`);
  }
  console.log(`\nToestemming mailing onbekend (GDPR): ${unknownConsent.length} van ${contacten.length} contactpersonen`);
  console.log(`\nHerinneringen aangemaakt: ${herinneringen.length} (${herinneringen.filter((h) => !h.done).length} open)`);

  console.log("\nRijen in database:");
  for (const t of ["bedrijven", "contactpersonen", "offertes", "producten", "offerte_lijnen", "herinneringen"]) {
    console.log(`  ${t.padEnd(16)} ${await count(t)}`);
  }
  console.log("\n✔ Seed klaar.");
}

main().catch((e) => {
  console.error(e instanceof SeedError ? `\n${e.message}` : e);
  process.exitCode = 1;
});
