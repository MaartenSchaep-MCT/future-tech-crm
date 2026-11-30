# Spec Delta

## Purpose

Turns contact requests from the zitwerk.nl website into leads in the CRM automatically, with the right owner and a follow-up reminder, so no request is lost or retyped.

## ADDED Requirements

### Requirement: Secure lead endpoint
The system SHALL accept website form submissions at `POST /api/leads` only with the configured secret token. It SHALL reject requests without a valid token (401), limit each IP address to 10 submissions per hour (429), and treat submissions with a filled honeypot field, or sent less than 3 seconds after the form loaded, as spam. Spam is logged but creates nothing.

#### Scenario: Missing token
- **WHEN** a request is posted without the token
- **THEN** it is rejected with status 401 and nothing is created

#### Scenario: Spam bot
- **WHEN** a submission arrives with the honeypot field filled in
- **THEN** it is logged as spam and no records are created

### Requirement: Required fields
A submission SHALL contain a name, a valid email address and a message. A company name and phone number are optional. Invalid submissions SHALL be logged as rejected with the reason, and SHALL create nothing.

#### Scenario: Invalid email
- **WHEN** a submission has the email "jan@"
- **THEN** it is logged as rejected with reason "ongeldig e-mailadres" and nothing is created

### Requirement: Create or match company, contact and deal
For a valid submission, the system SHALL find a matching company using the same duplicate rules as manual entry, or create one with source `website`, named after the form's company field (or "<name> (particulier)" when empty). It SHALL find the contact by email within that company or create one, and create a `lead` deal "Websiteaanvraag: <first 60 characters of the subject or message>".

#### Scenario: New company
- **WHEN** "Sara De Smet" of "Bakkerij De Smet" submits the form, and that company doesn't exist
- **THEN** the company, the contact Sara De Smet and a `lead` deal "Websiteaanvraag: …" exist, owned by the default lead owner

#### Scenario: Existing customer
- **GIVEN** "Delta Logistiek NV" exists and is owned by Jonas
- **WHEN** a contact of "Delta Logistiek" submits the form with a known email
- **THEN** no new company or contact is created, and a new `lead` deal is added for Delta, owned by Jonas

### Requirement: Lead owner
A deal created from the website SHALL be owned by the owner of the matched company. For a new company, the company and deal SHALL be owned by the default lead owner set by directie.

#### Scenario: Default owner
- **GIVEN** directie set Lien as the default lead owner
- **WHEN** a lead arrives for a company that doesn't exist yet
- **THEN** the new company and deal are owned by Lien

### Requirement: Message, reminder and notification
For every created lead, the full form message SHALL be logged as an activity of type `email` with source `website` on the company and the deal. A reminder "Nieuwe websiteaanvraag opvolgen" dated today SHALL be created for the deal owner, and the owner SHALL receive an email with the lead details and a link to the deal.

#### Scenario: Follow-up
- **WHEN** a lead is created for Jonas
- **THEN** Jonas' dashboard shows the reminder under "Vandaag", and he receives a notification email linking to the deal

### Requirement: Consent from the form
If the form's mailing consent box is ticked, the contact's consent SHALL be set to `ja` with source `websiteformulier`, recorded in the consent history. If it is not ticked, an existing consent SHALL stay unchanged, and a new contact SHALL get `onbekend`.

#### Scenario: Box ticked
- **WHEN** Sara ticks the consent box
- **THEN** her consent is `ja`, with a history entry with source `websiteformulier`

#### Scenario: Box not ticked for existing contact
- **GIVEN** an existing contact has consent `nee`
- **WHEN** they submit the form without ticking the box
- **THEN** their consent stays `nee`

### Requirement: No double leads from retries
The same submission (same email, message and minute) received more than once SHALL create records only once. Later copies are logged as duplicates.

#### Scenario: Website retries
- **WHEN** the website sends the same submission twice within a minute
- **THEN** only one deal exists, and the second request is logged as a duplicate

### Requirement: Lead settings and log
Directie SHALL be able to set the default lead owner, and SHALL see the recent submissions with their result (aangemaakt, gekoppeld aan bestaand bedrijf, geweigerd, spam, dubbel) and a link to the created deal.

#### Scenario: Review submissions
- **WHEN** directie opens `/beheer/website-leads`
- **THEN** the submissions of the last 30 days are listed with their result and links
