# visual-style Specification

## Purpose

Defines app-wide visual conventions so every screen of Zitwerk CRM looks consistent, starting with typography.

## Requirements

### Requirement: Sans-serif typography everywhere
All text in the app SHALL render in a sans-serif font. This includes native form controls (select, input, button, textarea) and the option lists they open. When the brand web font is not available to an element, the text SHALL fall back to a sans-serif system font, never to the browser's default serif font.

#### Scenario: Product picker in the quote builder
- **GIVEN** the user is on a deal detail page with the quote builder open
- **WHEN** the user opens the "Product" dropdown
- **THEN** the selected value and every option in the list show in a sans-serif font

#### Scenario: Web font unavailable
- **WHEN** the brand web font fails to load or cannot be used by the browser for an element
- **THEN** that element's text shows in a sans-serif system font
