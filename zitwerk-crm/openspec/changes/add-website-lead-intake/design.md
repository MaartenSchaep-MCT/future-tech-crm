# Design

## Context

- zitwerk.nl runs WordPress with Elementor Pro, seen in the site's stylesheets (`elementor-pro`). Elementor Pro forms have a "Webhook" action that POSTs the fields (form-encoded, or JSON with "advanced data") to a URL. It can't add custom headers.
- After the earlier changes, these exist:
  - the duplicate check (`zoekDuplicaten`)
  - `zet_toestemming` with a source
  - `activiteiten`
  - reminders with an owner
  - `lib/mail.ts`

## Goals / Non-Goals

**Goals:**
- Zero manual steps from the form to a followed-up lead.
- Robust against spam and retries.

**Non-Goals:**
- A CRM-hosted form or embed script. The site's own form stays.
- Lead scoring and round-robin assignment. There's one default owner, which can change later.
- Other sources (LinkedIn, phone systems).

## Decisions

1. **Authentication:** the token is passed as a query parameter (`/api/leads?token=…`) because Elementor webhooks can't set headers, and it's compared in constant time. The URL is only stored in the WordPress admin. Rotate the token if it leaks.
2. **Parsing:** accept both `application/x-www-form-urlencoded` and JSON. Elementor sends `fields[<id>][value]` in advanced mode and plain field names otherwise. `lib/leads.ts` maps configured field ids or names (`naam`, `email`, `bedrijf`, `telefoon`, `onderwerp`, `bericht`, `toestemming`, `hp_website` honeypot, `geladen_op` timestamp) to a typed `Aanvraag`, and validates it. Unit tests use real Elementor payload samples.
3. **Spam:** a honeypot field, plus a minimum fill time from a hidden timestamp field that a small script on the form fills in. If there's no timestamp, the time check is skipped. The rate limit is per IP in a Postgres table (`website_inzendingen` count over the last hour), so no extra infrastructure is needed.
4. **Idempotency:** `sleutel = sha256(lower(email) + message + minute)`, unique in `website_inzendingen`, using `insert … on conflict do nothing returning id`. Duplicates get the result `dubbel`.
5. **Processing:**
   - The route uses the admin client (there's no user session), but writes through the same database functions as the app: duplicate check, `zet_toestemming`, deal creation.
   - Activities and reminders get `bron = 'website'`.
   - The notification mail is sent after the commit. A mail failure is logged and doesn't fail the request.
   - The response is always `200 {"ok":true}` for accepted, spam and duplicate submissions, so bots learn nothing. Only a bad token (401) and the rate limit (429) differ.
6. **Raw payload storage:** kept for 90 days for troubleshooting, then purged by the daily job from `add-automatic-follow-ups`. The payload contains personal data, so the GDPR export and erasure cover it by matching the email address.

## Risks / Trade-offs

- [The token in the URL shows up in server logs] → It's only in WordPress admin and our logs, and the route strips the query from logged URLs. The token can be rotated.
- [A wrong field mapping silently loses data] → Submissions that don't validate are logged with the raw payload and shown as `geweigerd` on the settings page.
- [A private person treated as a company] → Named "<naam> (particulier)" so the verkoper can recognize and fix it.

## Open Questions

- Which form(s) on zitwerk.nl should feed the CRM (contact only, or also the "Bereken verzuimkosten" calculator), and who can edit the WordPress site? This affects the setup on the site, not the endpoint design.
