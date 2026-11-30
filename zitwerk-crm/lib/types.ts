export const STATUSSEN = ["lead", "bezoek", "offerte", "onderhandeling", "gewonnen", "verloren"] as const;
export type Status = (typeof STATUSSEN)[number];

export const STATUS_LABEL: Record<Status, string> = {
  lead: "Lead",
  bezoek: "Bezoek",
  offerte: "Offerte",
  onderhandeling: "Onderhandeling",
  gewonnen: "Gewonnen",
  verloren: "Verloren",
};

export const STATUS_KLEUR: Record<Status, string> = {
  lead: "bg-slate-100 text-slate-700",
  bezoek: "bg-sky-100 text-sky-800",
  offerte: "bg-amber-100 text-amber-800",
  onderhandeling: "bg-violet-100 text-violet-800",
  gewonnen: "bg-emerald-100 text-emerald-800",
  verloren: "bg-rose-100 text-rose-800",
};

export const isStatus = (s: unknown): s is Status => STATUSSEN.includes(s as Status);

export type Bedrijf = {
  id: number;
  naam: string;
  type: string | null;
  sector: string | null;
  gemeente: string | null;
  btw_nummer: string | null;
  account_manager: string | null;
};

export type Contactpersoon = {
  id: number;
  voornaam: string | null;
  familienaam: string | null;
  functie: string | null;
  email: string | null;
  telefoon: string | null;
  toestemming_mailing: "ja" | "nee" | "onbekend";
  email_ontbreekt: boolean;
};

export type Offerte = {
  id: number;
  bedrijf_id: number;
  omschrijving: string;
  bedrag_excl_btw: number;
  status: Status;
  datum_offerte: string | null;
  laatste_opvolging: string | null;
  account_manager: string | null;
};

export type Product = { artikelnummer: string; omschrijving: string; prijs_excl_btw: number };

export type OfferteLijn = {
  id: number;
  artikelnummer: string;
  omschrijving: string;
  aantal: number;
  prijs_excl_btw: number;
};

export type Herinnering = { id: number; deal_id: number; datum: string; notitie: string; done: boolean };
