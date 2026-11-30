"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { calcTotals, isGeldigAantal } from "@/lib/totals";

export type ActieResultaat = { ok: true } | { ok: false; fout: string };

function revalidate(dealId?: number) {
  revalidatePath("/");
  revalidatePath("/pipeline");
  if (dealId) revalidatePath(`/deals/${dealId}`);
}

/** Saves quote lines for a deal (replacing earlier ones); deal -> status offerte, bedrag = subtotal. */
export async function saveOfferte(
  dealId: number,
  lijnen: { artikelnummer: string; aantal: number }[],
): Promise<ActieResultaat> {
  if (!Number.isInteger(dealId)) return { ok: false, fout: "Ongeldige deal." };
  if (!Array.isArray(lijnen) || lijnen.length === 0) {
    return { ok: false, fout: "Voeg minstens één lijn toe aan de offerte." };
  }
  if (!lijnen.every((l) => isGeldigAantal(l.aantal))) {
    return { ok: false, fout: "Elk aantal moet een geheel getal van minstens 1 zijn." };
  }

  // Prices come from the catalog, never from the client.
  const { data: producten, error: pErr } = await supabase
    .from("producten")
    .select("*")
    .in("artikelnummer", [...new Set(lijnen.map((l) => l.artikelnummer))]);
  if (pErr) return { ok: false, fout: pErr.message };
  const catalogus = new Map((producten ?? []).map((p) => [p.artikelnummer, p]));

  const rijen = [];
  for (const l of lijnen) {
    const p = catalogus.get(l.artikelnummer);
    if (!p) return { ok: false, fout: `Onbekend product: ${l.artikelnummer}` };
    rijen.push({
      offerte_id: dealId,
      artikelnummer: p.artikelnummer,
      omschrijving: p.omschrijving,
      aantal: l.aantal,
      prijs_excl_btw: Number(p.prijs_excl_btw),
    });
  }
  const { subtotaal } = calcTotals(rijen);

  const del = await supabase.from("offerte_lijnen").delete().eq("offerte_id", dealId);
  if (del.error) return { ok: false, fout: del.error.message };
  const ins = await supabase.from("offerte_lijnen").insert(rijen);
  if (ins.error) return { ok: false, fout: ins.error.message };
  const upd = await supabase
    .from("offertes")
    .update({ status: "offerte", bedrag_excl_btw: subtotaal })
    .eq("id", dealId);
  if (upd.error) return { ok: false, fout: upd.error.message };

  revalidate(dealId);
  return { ok: true };
}

export type FormState = { fout?: string; velden?: { datum?: boolean; notitie?: boolean }; ok?: boolean };

/** Adds an open reminder to a deal (form action for useActionState). */
export async function addHerinnering(_prev: FormState, formData: FormData): Promise<FormState> {
  const dealId = Number(formData.get("deal_id"));
  const datum = String(formData.get("datum") ?? "").trim();
  const notitie = String(formData.get("notitie") ?? "").trim();

  const velden = { datum: !/^\d{4}-\d{2}-\d{2}$/.test(datum), notitie: notitie === "" };
  if (!Number.isInteger(dealId)) return { fout: "Ongeldige deal." };
  if (velden.datum || velden.notitie) {
    return { fout: "Vul een datum en een notitie in.", velden };
  }

  const { error } = await supabase.from("herinneringen").insert({ deal_id: dealId, datum, notitie, done: false });
  if (error) return { fout: error.message };
  revalidate(dealId);
  return { ok: true };
}

/** Marks a reminder as done (plain form action). */
export async function markHerinneringDone(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  const { data, error } = await supabase
    .from("herinneringen")
    .update({ done: true })
    .eq("id", id)
    .select("deal_id")
    .single();
  if (error) throw new Error(error.message);
  revalidate(data?.deal_id);
}
