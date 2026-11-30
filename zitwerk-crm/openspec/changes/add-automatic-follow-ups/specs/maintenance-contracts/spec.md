# Spec Delta

## Purpose

Tracks Zitwerk's maintenance contracts per company with their end dates, so renewals can be planned instead of remembered.

## ADDED Requirements

### Requirement: Record a maintenance contract
The user SHALL be able to add, edit and end a maintenance contract on a company, with a description, start date, end date (after the start date), yearly amount excl. btw, status (`actief`, `opgezegd` or `verlengd`) and an optional source deal. The company page SHALL list its contracts, with active contracts first.

#### Scenario: Add contract
- **WHEN** the user adds a contract "Onderhoud 40 bureaustoelen" from 01/01/2026 to 31/12/2026 on Gemeente Zuidlede
- **THEN** it is listed as `actief` on the company page with its end date

#### Scenario: End before start
- **WHEN** the end date is before the start date
- **THEN** the contract is not saved and a Dutch message explains why

### Requirement: Contract from a won deal
On a deal with status `gewonnen`, the user SHALL be able to create a maintenance contract that is prefilled with the deal's company, description and amount and is linked to the deal.

#### Scenario: Create from deal
- **WHEN** the user clicks "Maak onderhoudscontract" on a won deal
- **THEN** a contract form opens, prefilled from the deal

### Requirement: Renewal closes the old contract
When a renewal deal created for a contract is marked `gewonnen`, the old contract SHALL become `verlengd`, and the user SHALL be offered a new contract prefilled with the next period.

#### Scenario: Renewal won
- **WHEN** the renewal deal for "Onderhoud 40 bureaustoelen" is marked `gewonnen`
- **THEN** the 2026 contract becomes `verlengd`, and a new contract from 01/01/2027 to 31/12/2027 is proposed
