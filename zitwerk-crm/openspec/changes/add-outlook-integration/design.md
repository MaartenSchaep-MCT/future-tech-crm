# Design

## Context

- After `add-customer-records-and-timeline`, `activiteiten` has `type` (incl. `email` and `bezoek`), `bron` (incl. `outlook`) and `extern_id` (unique when not null).
- After `add-quote-versions-and-pdf`, a sent version has a stored PDF in Storage, and `verstuurVersie` handles the status change.
- After `add-automatic-follow-ups`, `lib/mail.ts` defines a mail transport interface, and a cron route pattern with `CRON_SECRET` exists.

## Goals / Non-Goals

**Goals:**
- Data minimization: metadata and a short preview only, and only for known contacts.
- Each user's tokens can access only their own mailbox (delegated permissions, not application-wide).

**Non-Goals:**
- Syncing Outlook contacts into the CRM, or the other way round.
- Syncing calendar events created directly in Outlook back into the CRM (one-way, CRM to Outlook only).
- Shared mailboxes such as info@zitwerk. This could be a later change with application permissions.
- An Outlook add-in.

## Decisions

1. **OAuth authorization-code flow with PKCE** against `login.microsoftonline.com/<tenant>`, with the scopes `offline_access Mail.Read Mail.Send Calendars.ReadWrite User.Read`.
   - The callback stores the refresh token in `outlook_koppelingen`, encrypted with AES-GCM using `TOKEN_ENCRYPTION_KEY`.
   - That table has RLS on with **no** policies for `authenticated`, so only the admin client (server jobs and routes) can read it.
   - Access tokens are never stored.
2. **Mail sync with Graph delta queries:**
   - Uses `/me/mailFolders/inbox/messages/delta` and `/me/mailFolders/sentitems/messages/delta`, with the delta link stored per user, selecting only `id, internetMessageId, subject, bodyPreview, from, toRecipients, ccRecipients, sentDateTime, webLink`.
   - Addresses are matched case-insensitively against `contactpersonen.email`, excluding erased contacts.
   - Dedup key: `extern_id = internetMessageId`, so one mail seen by two users is stored once.
   - The preview is truncated to 200 characters.
3. **Job:** `/api/cron/outlook` every 15 minutes, processing connections in turn with a time budget. On `invalid_grant`, it marks the connection `verlopen`, which the profile shows.
4. **Send quote:** `POST /me/sendMail` with the PDF from Storage as a `fileAttachment` (base64; the size stays under Graph's 3 MB inline limit for these PDFs). Then call `verstuurVersie` (if it was a concept) and log an `email` activity with `bron = outlook`.
5. **Plan visit:**
   - `POST /me/events` with the `Europe/Brussels` time zone, storing `event_id` on the activity (`extern_id = 'event:' + id`).
   - Update with `PATCH`, and cancel with `POST /me/events/{id}/cancel`.
6. **`lib/graph.ts`:** a thin `fetch` wrapper (no SDK) with token refresh, retry on 429 with `Retry-After`, and typed responses for the few endpoints used.

## Risks / Trade-offs

- [Zitwerk's Microsoft 365 administrator doesn't grant admin consent] → Without it, users can consent for themselves only if tenant policy allows. This is listed as an open question, and the feature stays off until consent is given.
- [Privacy: colleagues see subjects of mails in other users' boxes] → Only mails with known customer contacts are synced, and only for companies the viewer is allowed to see (RLS). This is documented in Zitwerk's privacy statement, and users are told when they connect.
- [Token leak] → Tokens are encrypted at rest, the table is readable only by the service role, and the encryption key is rotated by re-connecting.

## Open Questions

- Does Zitwerk use Microsoft 365 in one tenant, and who gives admin consent: the power user or Zitwerk's Microsoft 365 partner? Zitwerk has no IT department. This blocks go-live, but not the build (it can be developed against a test tenant).
