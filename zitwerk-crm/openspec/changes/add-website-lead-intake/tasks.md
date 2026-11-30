# Tasks

## 1. Database

- [ ] 1.1 Write `0011_website_leads.sql`: the `website_inzendingen` table (payload, `sleutel` unique, IP, result, links, time), with RLS readable by directie only, and the `standaard_lead_eigenaar` setting. Verify: inserting the same `sleutel` twice returns no second id.

## 2. Mapping and validation

- [ ] 2.1 Write `lib/leads.ts`: parse form-encoded and JSON Elementor payloads, map fields, validate (name, email, message), check the honeypot and fill time, and compute the idempotency key. Add unit tests with sample payloads for the valid, invalid-email, spam and duplicate cases. Verify: `npm test` passes.

## 3. Endpoint

- [ ] 3.1 Build `app/api/leads/route.ts`: constant-time token check, per-IP rate limit, logging, the response rules from design.md decision 5, and the query string stripped from logs. Verify: the "Missing token", "Spam bot" and "Website retries" scenarios with `curl`.
- [ ] 3.2 Add lead creation (match or create company and contact, consent rule, deal, activity, reminder) and the notification mail after commit. Verify with `curl`: the "New company", "Existing customer", "Box ticked" and "Box not ticked for existing contact" scenarios, and the reminder appears on the owner's dashboard.

## 4. Settings and site

- [ ] 4.1 Build `/beheer/website-leads`: the default owner setting and the 30-day submission log with results and links. Verify: a verkoper cannot open it, and directie sees the test submissions.
- [ ] 4.2 Write the Elementor setup guide (webhook URL with token, field ids, honeypot field, timestamp script, consent checkbox) for Zitwerk's web agency. Verify: a submission from a staging copy of the form creates a lead end to end.

## 5. Integration check

- [ ] 5.1 Lint, tests and build all pass. The payload purge after 90 days is added to the daily job. The GDPR export and erasure include `website_inzendingen` for the contact's email.
