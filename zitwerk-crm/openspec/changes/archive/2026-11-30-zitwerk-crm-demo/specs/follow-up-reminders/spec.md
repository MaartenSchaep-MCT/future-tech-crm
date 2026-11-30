# Spec Delta

## Purpose

Makes sure deals get followed up by keeping dated reminders per deal and showing which ones are overdue or due soon on the home dashboard.

## ADDED Requirements

### Requirement: Reminders belong to a deal
A reminder (herinnering) SHALL have a deal, a date, a note and a done state. The deal detail page SHALL list the deal's reminders with date, note and done state, sorted by date.

#### Scenario: Deal with reminders
- **WHEN** the user opens a deal that has reminders
- **THEN** its reminders are listed by date, and open and done reminders are visually distinguishable

### Requirement: Add a reminder on a deal
The deal detail page SHALL have a form to add a reminder with a date (required) and a note (required). A new reminder starts as not done.

#### Scenario: Add reminder
- **WHEN** the user enters date 2026-12-03 and note "Bellen over levertermijn" and submits
- **THEN** the reminder appears in the deal's reminder list as open

#### Scenario: Missing fields
- **WHEN** the user submits without a date or note
- **THEN** no reminder is created and the form indicates the missing field

### Requirement: Mark a reminder done
The user SHALL be able to mark an open reminder as done from the dashboard and from the deal detail page. Done reminders no longer appear on the dashboard.

#### Scenario: Complete from dashboard
- **WHEN** the user marks an overdue reminder as done on the dashboard
- **THEN** it disappears from the dashboard and shows as done on the deal detail page

### Requirement: Dashboard of due reminders
The home page (`/`) SHALL show open reminders in three sections: "Achterstallig" (date before today), "Vandaag" (date today), and "Deze week" (after today up to and including Sunday of the current week). "Today" is determined in the Europe/Brussels time zone. Each reminder shows date, note, company name and deal description, and links to the deal. Open reminders after this week are not shown. Each section shows an empty-state message when it has no reminders.

#### Scenario: Classification
- **GIVEN** today is Monday 2026-11-30
- **WHEN** open reminders exist dated 2026-06-18, 2026-11-30, 2026-12-03 and 2026-12-08
- **THEN** 2026-06-18 is under Achterstallig, 2026-11-30 under Vandaag, 2026-12-03 under Deze week, and 2026-12-08 is not shown

#### Scenario: Sunday boundary
- **GIVEN** today is Monday 2026-11-30
- **WHEN** an open reminder is dated Sunday 2026-12-06
- **THEN** it is shown under Deze week

#### Scenario: Nothing due
- **WHEN** a section has no open reminders
- **THEN** it shows a Dutch empty-state message such as "Geen herinneringen"
