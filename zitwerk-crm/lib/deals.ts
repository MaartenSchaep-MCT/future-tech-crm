import { supabase } from "@/lib/supabase";
import type { Bedrijf, Contactpersoon, Herinnering, Offerte, OfferteLijn, Product } from "@/lib/types";

export type DealDetail = {
  deal: Offerte;
  bedrijf: Bedrijf;
  contacten: Contactpersoon[];
  lijnen: OfferteLijn[];
  herinneringen: Herinnering[];
  producten: Product[];
};

/** Loads everything the deal detail page needs; null when the deal does not exist. */
export async function getDeal(id: number): Promise<DealDetail | null> {
  if (!Number.isInteger(id)) return null;
  const { data: deal, error } = await supabase.from("offertes").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!deal) return null;

  const [bedrijf, contacten, lijnen, herinneringen, producten] = await Promise.all([
    supabase.from("bedrijven").select("*").eq("id", deal.bedrijf_id).single(),
    supabase.from("contactpersonen").select("*").eq("bedrijf_id", deal.bedrijf_id).order("familienaam"),
    supabase.from("offerte_lijnen").select("*").eq("offerte_id", id).order("id"),
    supabase.from("herinneringen").select("*").eq("deal_id", id).order("datum"),
    supabase.from("producten").select("*").order("artikelnummer"),
  ]);
  for (const r of [bedrijf, contacten, lijnen, herinneringen, producten]) {
    if (r.error) throw new Error(r.error.message);
  }
  const num = <T extends { prijs_excl_btw: unknown }>(rows: T[]) =>
    rows.map((r) => ({ ...r, prijs_excl_btw: Number(r.prijs_excl_btw) }));

  return {
    deal: { ...deal, bedrag_excl_btw: Number(deal.bedrag_excl_btw) } as Offerte,
    bedrijf: bedrijf.data as Bedrijf,
    contacten: (contacten.data ?? []) as Contactpersoon[],
    lijnen: num(lijnen.data ?? []) as OfferteLijn[],
    herinneringen: (herinneringen.data ?? []) as Herinnering[],
    producten: num(producten.data ?? []) as Product[],
  };
}
