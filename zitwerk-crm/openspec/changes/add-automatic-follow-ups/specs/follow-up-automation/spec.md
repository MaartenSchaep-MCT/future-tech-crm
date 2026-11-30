# Spec Delta

## Purpose

Creates follow-up work automatically from quote and contract dates, and tells each user by email what is due, so no quote or renewal is forgotten.

## ADDED Requirements

### Requirement: Quote follow-up reminder
Once a day, the system SHALL create a reminder for the deal owner on every quote version that has been `verstuurd` for at least N days (default 7) without being accepted or rejected. The reminder reads "Opvolgen offerte v<nr>" and is dated today.

#### Scenario: Seven days after sending
- **GIVEN** version 2 of a deal was sent on 23/11/2026 and is still `verstuurd`
- **WHEN** the daily job runs on 30/11/2026
- **THEN** the deal has an open automatic reminder "Opvolgen offerte v2" for its owner, dated 30/11/2026

### Requirement: Quote expiry reminder
Once a day, the system SHALL create a reminder N days (default 3) before the validity date of a version that is still `verstuurd`, reading "Offerte v<nr> vervalt op <datum>".

#### Scenario: Expiry soon
- **GIVEN** a sent version is valid until 03/12/2026
- **WHEN** the daily job runs on 30/11/2026
- **THEN** a reminder "Offerte v1 vervalt op 03/12/2026" is created

### Requirement: Contract renewal deal
Once a day, for every `actief` maintenance contract that ends within N days (default 90), the system SHALL create a renewal deal "Verlenging: <contract>" in stage `lead` for the company owner, with the contract's yearly amount and a reminder on that deal.

#### Scenario: Ninety days before end
- **GIVEN** contract "Onderhoud 40 bureaustoelen" ends on 28/02/2027
- **WHEN** the daily job runs on 30/11/2026
- **THEN** a deal "Verlenging: Onderhoud 40 bureaustoelen" with status `lead` exists for that company, with an open reminder

### Requirement: Automation is idempotent and self-cleaning
Each rule SHALL create at most one reminder (or renewal deal) per quote version or contract, no matter how often the job runs. When the reason for an open automatic reminder disappears, the job SHALL mark it done. Examples: the version is accepted, rejected or expired, or the contract is ended.

#### Scenario: Job runs twice
- **WHEN** the daily job runs twice on the same day
- **THEN** no duplicate reminders or deals are created

#### Scenario: Quote accepted
- **GIVEN** an open automatic "Opvolgen offerte v2" reminder
- **WHEN** version 2 is marked `aanvaard` and the job runs
- **THEN** that reminder is marked done

### Requirement: Daily email digest
Every working day at 07:00 Europe/Brussels, each active user with the digest enabled and at least one open reminder that is due today or overdue SHALL receive one Dutch email listing those reminders (date, company, deal, note) with links to the deals. Users without due reminders SHALL receive no email.

#### Scenario: Digest
- **GIVEN** Ines has 2 overdue reminders and 1 due today
- **WHEN** the digest runs on a weekday
- **THEN** Ines receives one email listing the 3 reminders with links

#### Scenario: Digest disabled
- **WHEN** a user has turned the digest off in their profile
- **THEN** they receive no digest email

### Requirement: Rule settings
Directie SHALL be able to change the three day-values (follow-up after sending, warning before expiry, renewal before contract end), each a whole number from 1 to 365. New values apply from the next job run.

#### Scenario: Change follow-up delay
- **WHEN** directie sets the follow-up delay to 5 days
- **THEN** the next job run creates follow-up reminders for versions sent 5 or more days ago
