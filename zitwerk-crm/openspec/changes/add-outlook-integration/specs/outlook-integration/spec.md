# Spec Delta

## Purpose

Connects each user's Microsoft 365 mailbox and calendar to the CRM, so emails with customers and planned visits show up in the timeline, and quotes can be sent from the user's own Outlook.

## ADDED Requirements

### Requirement: Connect and disconnect Outlook
A user SHALL be able to connect their own Microsoft 365 account from their profile and disconnect it again. The profile SHALL show whether the connection works, when the last sync ran, and a "Opnieuw koppelen" action when the connection has expired. A user's connection SHALL only be used for that user's own mailbox and calendar.

#### Scenario: Connect
- **WHEN** Ines clicks "Koppel Outlook" and approves the Microsoft sign-in
- **THEN** her profile shows "Outlook gekoppeld" with her email address

#### Scenario: Disconnect
- **WHEN** Ines clicks "Ontkoppel"
- **THEN** the stored tokens are deleted and no further mails are synced from her mailbox

### Requirement: Emails with contacts appear in the timeline
At least every 15 minutes, the system SHALL add to the company timeline every email in a connected mailbox that was sent to or received from the email address of a known contact. Each entry stores the date, direction (in or out), subject, a preview of at most 200 characters, the contact, the mailbox owner, and a link to open the message in Outlook. Emails with addresses that match no contact SHALL be ignored.

#### Scenario: Received mail
- **GIVEN** Amina Mertens (amina.mertens@vanhoutte.example) is a contact of Vanhoutte Accountants
- **WHEN** Ines receives a mail from that address with subject "Vraag over levering"
- **THEN** within 15 minutes, the Vanhoutte timeline shows an incoming email entry with that subject, linked to Amina, with an "Open in Outlook" link

#### Scenario: Unknown address
- **WHEN** Ines receives a mail from an address that belongs to no contact
- **THEN** nothing is added to the CRM

### Requirement: Synced mail is minimal and stored once
For synced emails, mail bodies and attachments SHALL NOT be stored. An email SHALL be added to the CRM only once, even when several connected users have it in their mailbox.

#### Scenario: Same mail in two mailboxes
- **GIVEN** Ines and Bart both received the same mail from a contact
- **WHEN** both mailboxes are synced
- **THEN** the timeline has one entry for that mail, without its body or attachments

### Requirement: Send a quote through Outlook
On a quote version, the user SHALL be able to send it from their own connected mailbox. A form is prefilled with a contact of the company with an email address, the subject "Offerte <nr> v<versie> – Zitwerk", a default text, and the version's PDF as an attachment. The user can edit the recipients, subject and text. After sending, the version SHALL be `verstuurd` (if it was a concept), and the timeline SHALL show an outgoing email entry.

#### Scenario: Send version 2
- **WHEN** Ines sends version 2 of a deal to An Janssens through Outlook
- **THEN** the mail with the PDF appears in Ines' Outlook sent items, version 2 is `verstuurd`, and the deal timeline shows the email

#### Scenario: Not connected
- **WHEN** a user without a connection opens "Verstuur via Outlook"
- **THEN** they are asked to connect Outlook first

### Requirement: Plan a visit in the Outlook calendar
On a deal, the user SHALL be able to plan a visit with a date, start and end time, location (default: the company's municipality), an optional contact to invite, and a note. This SHALL create an event in the user's Outlook calendar and a `bezoek` activity in the timeline on that date. Changing or cancelling the visit from the CRM SHALL update or cancel the Outlook event.

#### Scenario: Plan visit
- **WHEN** Bart plans a visit at Technova Software BV on 04/12/2026 from 10:00 to 11:00, inviting their contact
- **THEN** the event appears in Bart's Outlook calendar with the contact invited, and the deal timeline shows the planned visit

### Requirement: Synced mail data follows GDPR tools
Email entries SHALL be included in a contact's personal-data export, and SHALL be blanked when the contact is erased.

#### Scenario: Erased contact
- **WHEN** directie erases a contact who has synced email entries
- **THEN** the subjects and previews of those entries are removed
