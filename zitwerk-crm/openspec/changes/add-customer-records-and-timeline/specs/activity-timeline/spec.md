# Spec Delta

## Purpose

Gives every company and deal one chronological history of contact moments (calls, visits, emails, notes) and important system events, so anyone can see what was said and done.

## ADDED Requirements

### Requirement: Log a contact moment
The user SHALL be able to add an activity to a company with a type (notitie, telefoon, bezoek or email), a date (default today), a text, and optionally a contact person and a deal of that company. The author SHALL be recorded automatically.

#### Scenario: Log a call
- **WHEN** the user logs a "telefoon" activity on deal "Vervanging bureaustoelen" with contact An Janssens
- **THEN** it appears at the top of the timeline of both the company and that deal, showing the type, the date, the contact and the author

### Requirement: Timeline shows history newest first
The company page SHALL show all activities of the company, and the deal page SHALL show the activities linked to that deal, both newest first. The timeline SHALL also show system entries when a reminder is marked done and when a quote is saved.

#### Scenario: Quote saved
- **WHEN** the user saves a quote on a deal
- **THEN** the deal timeline shows a system entry "Offerte opgeslagen" with the subtotal and the author

### Requirement: Activities follow company access
Activities SHALL be visible only to users who can see the company they belong to.

#### Scenario: Other verkoper
- **WHEN** a verkoper who does not own the company requests its activities
- **THEN** none are returned
