# quote-builder Specification

## Purpose

Lets a salesperson build a priced quote for a deal from Zitwerk's product catalog, with Belgian 21% btw, and save it as quote lines on the deal.

## Requirements

### Requirement: Start a quote from the deal
The deal detail page SHALL have a "Maak offerte" button. It opens a quote builder for that deal. If the deal already has saved quote lines, the builder starts with those lines.

#### Scenario: Open builder
- **WHEN** the user clicks "Maak offerte" on a deal
- **THEN** a quote builder appears with a product picker and an empty line list (or the existing lines)

### Requirement: Add catalog lines with quantity
The user SHALL be able to add lines by choosing a catalog product (artikelnummer + omschrijving) and a whole quantity ≥ 1. A line's amount is quantity × the product's `prijs_excl_btw`. Lines can be removed and quantities changed.

#### Scenario: Add a line
- **WHEN** the user adds product `ZW-ST-350` (589) with quantity 12
- **THEN** a line shows Ergonomische bureaustoel Pro, 12 × € 589,00 = € 7.068,00

#### Scenario: Invalid quantity
- **WHEN** the user enters quantity 0 or a non-number
- **THEN** the line cannot be added or saved with that quantity

### Requirement: Automatic totals with 21% btw
The builder SHALL show, updated live, the subtotal excl. btw (sum of the lines), btw at 21% of the subtotal, and the total incl. btw. Each amount is rounded to the cent and formatted as euro (nl-BE).

#### Scenario: Totals
- **WHEN** the lines are 12 × 589 and 2 × 980
- **THEN** the subtotal is € 9.028,00, btw is € 1.895,88 and the total incl. btw is € 10.923,88

### Requirement: Save quote
Saving the quote SHALL store its lines as `offerte_lijnen` of the deal. Each line keeps artikelnummer, omschrijving, quantity and the unit price at the time of saving. Saving replaces earlier lines of the deal, sets the deal status to `offerte`, and sets the deal amount (bedrag excl. btw) to the quote subtotal. A quote with no lines cannot be saved.

#### Scenario: Save
- **WHEN** the user saves a quote with two lines on a deal with status `bezoek`
- **THEN** the deal has exactly those two quote lines, status `offerte`, and bedrag equal to the subtotal
- **AND** the detail page and pipeline show the updated status and amount

#### Scenario: Save again
- **WHEN** the user edits a saved quote and saves it again
- **THEN** the previous lines are replaced by the new ones, not added to them

#### Scenario: Empty quote
- **WHEN** the user tries to save without lines
- **THEN** nothing is saved and a Dutch message asks to add at least one line

### Requirement: Show saved quote
The deal detail page SHALL show the saved quote lines of the deal with subtotal, btw 21% and total incl. btw.

#### Scenario: Deal with saved quote
- **WHEN** the user opens a deal that has saved quote lines
- **THEN** the lines and the three totals are shown
