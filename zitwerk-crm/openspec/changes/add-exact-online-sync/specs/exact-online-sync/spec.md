# Spec Delta

## Purpose

Sends won customers and accepted orders from the CRM to Zitwerk's Exact Online administration, so they don't have to be typed again for invoicing.

## ADDED Requirements

### Requirement: Connect the Exact Online administration
Directie SHALL be able to connect one Exact Online administration for the whole company, see the connection status, the last successful sync and recent errors, and disconnect it. Other users SHALL NOT be able to see or change the connection.

#### Scenario: Connect
- **WHEN** directie connects Exact Online and chooses the administration "Zitwerk BV"
- **THEN** `/beheer/exact` shows "Verbonden met Zitwerk BV"

### Requirement: Push customer when a deal is won
When a deal becomes `gewonnen` and its company has no Exact link yet, the system SHALL look for an existing Exact customer with the same VAT number and link to it. If there is none, it SHALL create a customer in Exact with the company name, VAT number, municipality and main contact. The Exact customer code SHALL be stored on the company and shown on the company page.

#### Scenario: New customer
- **GIVEN** Technova Software BV has no Exact link, and no Exact customer has its VAT number
- **WHEN** a Technova deal is marked `gewonnen`
- **THEN** a customer "Technova Software BV" exists in Exact, and the company page shows its Exact code

#### Scenario: Existing customer in Exact
- **GIVEN** an Exact customer already has the VAT number of Delta Logistiek NV
- **WHEN** a Delta deal is won
- **THEN** the company is linked to that existing Exact customer, and no new customer is created

### Requirement: Push sales order when a quote is accepted
When a quote version is marked `aanvaard`, the system SHALL create a sales order in Exact for the linked customer, with one line per quote line (item code = artikelnummer, quantity, unit price excl. btw), and the reference "CRM offerte <dealnr> v<versie>". The Exact order number SHALL be stored on the deal and shown with a link to Exact. A version SHALL be pushed at most once.

#### Scenario: Accepted version
- **WHEN** version 2 of a Technova deal with two lines is accepted
- **THEN** Exact has a sales order for Technova with those two lines and the reference "CRM offerte <nr> v2", and the deal page shows the order number

#### Scenario: Unknown item
- **WHEN** a quote line's artikelnummer does not exist as an item in Exact
- **THEN** no order is created, the deal page shows "Exact: artikel ZW-XX-000 onbekend", and the error is listed on `/beheer/exact`

### Requirement: Failures are visible and can be retried
Every push attempt SHALL be logged with the time, type (customer or order), record, result and error message. Failed pushes SHALL be retried automatically up to 3 times. After that, directie SHALL be able to retry them by hand. The CRM SHALL never change or delete existing records in Exact.

#### Scenario: Exact unavailable
- **GIVEN** Exact Online returns an error three times for an order
- **WHEN** directie opens `/beheer/exact`
- **THEN** the order is listed as failed with the error, and "Opnieuw versturen" pushes it again
