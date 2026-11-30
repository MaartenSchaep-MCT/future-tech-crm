# Proposal

## Why

Should-requirement: "Koppeling met Outlook: mails en agenda." Verkopers send quotes and plan visits from Outlook. Those contact moments don't show up in the CRM, so the timeline is incomplete and colleagues can't see what was agreed. Quote PDFs are downloaded and attached by hand.

## What Changes

- **Connect Outlook per user:** each user links their Microsoft 365 account once from their profile, using OAuth through Microsoft Graph with delegated rights. They can disconnect at any time.
- **Emails in the timeline:**
  - Every 15 minutes, received and sent emails exchanged with an email address of a known contact person are added to that company's timeline: date, direction, subject, a short preview, and a link to open the mail in Outlook.
  - Mail bodies and attachments are **not** stored.
  - Emails with unknown addresses are ignored.
- **Send a quote from the CRM:** on a sent quote version, "Verstuur via Outlook" opens a prefilled mail form (to the chosen contact, subject, body, quote PDF attached). The mail is sent from the user's own mailbox, so it appears in their Outlook "Verzonden items", and it's logged in the timeline.
- **Plan a visit:** on a deal, "Plan bezoek" creates an event in the user's Outlook calendar (date, time, location = company municipality, invitee = the chosen contact, optional) and a `bezoek` activity in the timeline. The dashboard shows today's planned visits from the CRM.
- **Digest mail through Outlook (optional):** `add-automatic-follow-ups` can send its digest through Graph instead of Resend, if Zitwerk prefers that.

## Capabilities

### New Capabilities
- `outlook-integration`: connecting a Microsoft 365 account, syncing emails into the timeline, sending quotes and planning visits through Outlook.

### Modified Capabilities
<!-- activity-timeline gains entries with source "outlook"; the timeline requirements already allow any source, so no delta is needed there. -->

## Impact

- **Azure / Entra ID:**
  - an app registration in Zitwerk's tenant, with the delegated permissions `Mail.Read`, `Mail.Send`, `Calendars.ReadWrite` and `offline_access`
  - admin consent by Zitwerk's Microsoft 365 administrator. Zitwerk has no IT department, so the power user arranges this (with their Microsoft 365 partner if needed)
- **Database:** migration `0009_outlook.sql`:
  - the `outlook_koppelingen` table (user, encrypted refresh token, delta link, status), not readable by any client role
  - `activiteiten.extern_id` is used for deduplication (it already exists from `add-customer-records-and-timeline`)
- **Code:**
  - OAuth routes `/api/outlook/koppel` and `/api/outlook/callback`
  - `lib/graph.ts`
  - a sync job route `/api/cron/outlook` (every 15 min)
  - the send-quote form, the plan-visit form, and the connection status in the profile
- **Environment:** `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, `MS_TENANT_ID`, `TOKEN_ENCRYPTION_KEY`.
- **Depends on:** `add-auth-and-roles`, `add-customer-records-and-timeline` (timeline), `add-quote-versions-and-pdf` (PDF), and `add-gdpr-tools` (consent rules, and the export must include synced mail metadata).
