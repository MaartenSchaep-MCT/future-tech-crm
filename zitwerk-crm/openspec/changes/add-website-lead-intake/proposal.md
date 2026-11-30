# Proposal

## Why

Should-requirement: "Websiteformulier zet leads automatisch in het systeem." Today the contact form on zitwerk.nl ("Bespreek uw situatie") sends an email. Someone has to retype it into the CRM, or it gets lost in a mailbox. Leads from the website are the start of the pipeline, so they should arrive there directly and be followed up quickly.

## What Changes

- **Lead endpoint:** `POST /api/leads` receives form submissions from zitwerk.nl. The site runs WordPress with Elementor Pro, whose form "Webhook" action can post to a URL.
  - The endpoint is protected by a secret token and rate limiting, and ignores spam (honeypot field, minimum fill time).
- **Automatic lead creation.** For each valid submission:
  - **Company:** matched to an existing one with the same duplicate rules as manual entry, otherwise created with source `website`.
  - **Contact person:** matched on email within the company, otherwise created.
  - **Consent:** if the form's consent box is ticked, mailing consent `ja` is recorded with source `websiteformulier`; otherwise it stays `onbekend`.
  - **Deal:** a new deal "Websiteaanvraag: <onderwerp of eerste woorden>" with status `lead`, owned by the company's owner (or, for a new company, the default lead owner set by directie).
  - **Timeline and reminder:** the full message is logged as an activity, and the owner gets a reminder dated today, "Nieuwe websiteaanvraag opvolgen".
- **Notification:** the owner gets an email right away with the lead details and a link to the deal.
- **Settings:** directie sets the default lead owner and sees recent submissions (accepted, merged into existing, rejected as spam) on `/beheer/website-leads`.
- **The same submission is never created twice**, even if the website retries.

## Capabilities

### New Capabilities
- `lead-intake`: receiving website form submissions and turning them into a company, contact, deal, activity and reminder.

### Modified Capabilities
<!-- None: creates records through customer-records, gdpr-compliance and follow-up-reminders behavior as already specified. -->

## Impact

- **zitwerk.nl:** in the Elementor form, add a "Webhook" action with the endpoint URL plus token, a hidden honeypot field, and a consent checkbox if missing. This is done by Zitwerk's web agency (whitelabeldesign.nl) or by us with access.
- **Database:** migration `0011_website_leads.sql` adds the `website_inzendingen` table (raw payload, hash, result, links) and `instellingen.standaard_lead_eigenaar`.
- **Code:** the route handler `app/api/leads/route.ts`, `lib/leads.ts` (pure mapping and validation, tested), and the settings page.
- **Environment:** `LEAD_WEBHOOK_TOKEN`.
- **Depends on:** `add-auth-and-roles` (owners), `add-customer-records-and-timeline` (duplicate check, activities), `add-gdpr-tools` (consent with source) and `add-automatic-follow-ups` (`lib/mail.ts` for the notification).
