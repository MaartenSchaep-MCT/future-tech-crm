# Zitwerk CRM (demo)

Minimale CRM-demo voor Zitwerk: pipeline, deal-detail met offerte-builder (21% btw) en opvolgherinneringen.
Next.js 16 (App Router, Cache Components) + Supabase. **Demo only:** geen auth, geen RLS.

## Demo opstarten

1. **Omgeving** — `.env.local` bevat:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
2. **Schema** — plak `supabase/migrations/0001_init.sql` in de Supabase SQL Editor en klik *Run*.
   Het script dropt en hermaakt alle tabellen, dus opnieuw uitvoeren is veilig.
3. **Data** — de CSV's staan in `../data/` (naast deze map):
   ```
   npm install
   npm run seed
   ```
   De seed wist alle tabellen, voegt dubbele bedrijven samen, maakt herinneringen aan uit
   `laatste_opvolging` en print een opkuisrapport. Opnieuw uitvoeren zet de demo terug naar de beginstand.
4. **App** — `npm run dev` en open http://localhost:3000
5. **Tests** — `npm test` (dedupe, btw-berekening, datumvakken, formattering)

## Pagina's

| Route         | Inhoud                                                                    |
| ------------- | ------------------------------------------------------------------------- |
| `/`           | Dashboard: open herinneringen — achterstallig, vandaag, deze week         |
| `/pipeline`   | Deals per status, filter via `?status=`                                   |
| `/deals/[id]` | Deal, bedrijf, contactpersonen, herinneringen en "Maak offerte"           |

## Structuur

- `scripts/seed.ts` — CSV-import + opkuisrapport
- `lib/` — Supabase-client, dedupe, btw-totalen, datumlogica (pure functies met `*.test.ts`)
- `app/actions.ts` — server actions: offerte opslaan, herinnering toevoegen/afronden
- `openspec/changes/archive/2026-11-30-zitwerk-crm-demo/` — voorstel, specs, design en taken van de demo
- `openspec/changes/` — geplande uitbreidingen (voorstel A uit de offerte)
