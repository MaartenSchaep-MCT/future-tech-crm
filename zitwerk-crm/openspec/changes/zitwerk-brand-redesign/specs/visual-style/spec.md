# Spec Delta

## ADDED Requirements

### Requirement: Zitwerk brand look
Every page SHALL use the Zitwerk brand look taken from zitwerk.nl:
- colors: yellow `#FFC300` as the main color, near-black ink `#000814` for text, and light gray `#F3F3F3` for the page background
- fonts: Nunito for headings and body text
- shapes: rounded blocks without drop shadows, and pill-shaped buttons

#### Scenario: Dashboard in brand style
- **WHEN** the user opens the dashboard
- **THEN** the page background is light gray, the "Dashboard" heading is set in Nunito, and the reminder sections are white blocks with rounded corners

#### Scenario: Consistent across pages
- **WHEN** the user navigates from the dashboard to the pipeline and to a deal detail page
- **THEN** the header, fonts, colors, buttons and blocks look the same on every page

### Requirement: Yellow title band on every page
Every page SHALL open with a full-width Zitwerk-yellow band that holds the page title, the way zitwerk.nl uses large yellow sections. The band SHALL also hold the page's key context: the date and the reminder counts on the dashboard, the status filter on the pipeline, and the status and company on a deal page.

#### Scenario: Dashboard band
- **WHEN** the user opens the dashboard
- **THEN** a yellow band across the full width shows "Dashboard", today's date and the number of reminders for Achterstallig, Vandaag and Deze week

#### Scenario: Pipeline band
- **WHEN** the user opens the pipeline
- **THEN** the title "Pipeline" and the status filter chips sit on a yellow band

### Requirement: Soft separation instead of hard lines
Content blocks SHALL be set apart from the page by background color (white on light gray, or light on yellow), not by outlines. Cards SHALL have no visible border. Rows inside tables and lists MAY be separated by a very light hairline; form inputs keep a visible outline.

#### Scenario: Cards without outlines
- **WHEN** the user views any card on the dashboard, pipeline or deal page
- **THEN** the card is a white rounded block on the gray background with no border line around it

### Requirement: Readable primary actions
Primary action buttons SHALL be Zitwerk yellow with dark ink text. Text on any colored button or chip SHALL have a contrast ratio of at least 4.5:1 with its background.

#### Scenario: Save a quote button
- **WHEN** the quote builder is open
- **THEN** the "Offerte opslaan" button is yellow with dark text, not white text

### Requirement: Current page shown in the header
The header SHALL show the "Zitwerk CRM" name and links to Dashboard and Pipeline, and SHALL visually mark the link for the section the user is in. Deal detail pages count as part of Pipeline.

#### Scenario: On a deal page
- **WHEN** the user is on `/deals/12`
- **THEN** the "Pipeline" link in the header is marked as current and "Dashboard" is not
