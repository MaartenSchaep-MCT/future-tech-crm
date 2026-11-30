# Spec Delta

## ADDED Requirements

### Requirement: No horizontal scrolling on phones
Every page SHALL fit the screen width from 360px upward, without horizontal page scrolling. Long text SHALL wrap or be truncated with the full text available (for example, as a tooltip or on the detail page).

#### Scenario: Pipeline on a phone
- **WHEN** the pipeline is opened at 375px width
- **THEN** the page does not scroll sideways, and every deal's company, description, amount and status are readable

### Requirement: Tables become lists on small screens
Below the medium breakpoint (768px), tabular data SHALL be shown as a list of compact cards instead of a table. Each card shows the row's key fields and links to the same place the table row links to. This covers the pipeline deals, contacts, quote lines and quote versions.

#### Scenario: Contacts on a phone
- **WHEN** a deal page is opened at 375px width
- **THEN** each contact is a card with name, function, a tappable phone number and email, and its consent

### Requirement: Mobile navigation menu
Below 768px, the header SHALL show the logo and a menu button. The button opens a menu with every navigation link, the user's name and "Uitloggen". The menu SHALL be usable with keyboard and screen reader (labelled button, focus moves into the menu, Escape closes it) and SHALL close after choosing a link.

#### Scenario: Open menu
- **WHEN** the user taps the menu button on a phone
- **THEN** a menu with Dashboard, Pipeline, Bedrijven, Overzicht (and Beheer for directie) appears, and choosing a link closes it and opens that page

### Requirement: Touch-friendly controls
On touch screens, buttons, form fields and tappable list items SHALL be at least 44×44 CSS pixels. Forms SHALL stack their fields full-width below 768px.

#### Scenario: Reminder form on a phone
- **WHEN** the reminder form is shown at 375px width
- **THEN** the date field, note field and button are stacked full-width, and each is at least 44px tall

### Requirement: Call and email from the CRM
Phone numbers SHALL be `tel:` links and email addresses SHALL be `mailto:` links wherever contacts are shown.

#### Scenario: Call a contact
- **WHEN** the user taps a contact's phone number on a phone
- **THEN** the phone's dialer opens with that number

### Requirement: Installable on the home screen
The app SHALL provide a web app manifest with the name "Zitwerk CRM", the Zitwerk icon and the brand colors, so it can be added to a phone's home screen and opens in standalone mode. No offline functionality is required.

#### Scenario: Add to home screen
- **WHEN** the user adds the CRM to the home screen on Android or iOS
- **THEN** the icon shows "Zitwerk CRM", and opening it shows the app without the browser address bar
