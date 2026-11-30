# Spec Delta

## Purpose

Turns a quote version into a document Zitwerk can send to the customer: a branded PDF that matches the version exactly and never changes once the version has been sent.

## ADDED Requirements

### Requirement: Quote PDF
The user SHALL be able to download a PDF of any quote version. The PDF SHALL show the Zitwerk logo and company details, the customer's name, address and VAT number, the quote and version number, the date, every line (artikelnummer, omschrijving, quantity, unit price, amount), subtotal excl. btw, btw 21%, total incl. btw, and the validity date when the version has been sent. Amounts SHALL use the Belgian format (€ 1.234,56).

#### Scenario: Download
- **WHEN** the user clicks "PDF" on version 2 of a deal
- **THEN** a PDF named like `Offerte-<dealnr>-v2.pdf` downloads, and its lines and totals equal those shown on the deal page

### Requirement: Sent PDF is frozen
When a version is sent, its PDF SHALL be generated once and stored. Later downloads of that version SHALL return the stored file, even if product prices or customer data change afterwards. Concept versions are generated on demand and marked "CONCEPT".

#### Scenario: Price changes after sending
- **GIVEN** version 1 was sent with product ZW-ST-350 at € 589,00
- **WHEN** directie later changes that product's price, and the user downloads version 1 again
- **THEN** the PDF still shows € 589,00

### Requirement: PDF access follows deal access
A quote PDF SHALL be downloadable only by users who can see the deal.

#### Scenario: Other verkoper
- **WHEN** a verkoper requests the PDF of a deal they cannot see
- **THEN** the request is refused
