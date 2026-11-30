# Tasks

## 1. Setup

- [ ] 1.1 Register the Entra app in a test tenant (redirect URI, delegated scopes) and document the steps for Zitwerk's power user in the README. Verify: a test sign-in returns an authorization code.
- [ ] 1.2 Write `0009_outlook.sql`: the `outlook_koppelingen` table, with RLS on and no client policies. Verify: a logged-in user selecting from it gets zero rows.

## 2. Connection

- [ ] 2.1 Add `lib/graph.ts` (token refresh, 429 retry), AES-GCM token encryption with unit tests, and the routes `/api/outlook/koppel` and `/api/outlook/callback` (PKCE, state check). Verify: connecting stores an encrypted token, and the profile shows "Outlook gekoppeld".
- [ ] 2.2 Add disconnect, and the expired-connection status with "Opnieuw koppelen". Verify: after disconnecting, the token row is gone, and a revoked token marks the connection `verlopen` on the next sync.

## 3. Mail sync

- [ ] 3.1 Build the `/api/cron/outlook` delta sync (inbox and sent items), contact matching, dedup on `internetMessageId`, the 200-character preview, and no bodies or attachments stored. Verify against the test tenant: the "Received mail" and "Unknown address" scenarios, and the same mail in two mailboxes is stored once.
- [ ] 3.2 Show email entries in the timeline with direction and an "Open in Outlook" link. Include them in the GDPR export, and blank them on erasure. Verify the "Erased contact" scenario.

## 4. Send and plan

- [ ] 4.1 Build the "Verstuur via Outlook" form with the prefilled contact, subject and text and the PDF attachment, then update the version status and log the activity. Verify the "Send version 2" and "Not connected" scenarios.
- [ ] 4.2 Build "Plan bezoek" (create, change and cancel the event, plus the `bezoek` activity), and show today's visits on the dashboard. Verify: the event appears, moves and is cancelled in the test calendar.

## 5. Integration check

- [ ] 5.1 Lint, tests and build all pass. Do a full run in the test tenant with two users. The README covers the setup for Zitwerk's power user (app registration, admin consent, env vars).
