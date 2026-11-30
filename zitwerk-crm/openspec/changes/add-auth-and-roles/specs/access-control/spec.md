# Spec Delta

## Purpose

Makes sure only Zitwerk staff can use the CRM, and that each person sees exactly the customers they are allowed to see. Visibility is enforced in the database, not only in the screens.

## ADDED Requirements

### Requirement: Login required
Every page except the login and password-reset pages SHALL require a logged-in user. A visitor without a valid session SHALL be sent to `/login` and returned to the page they asked for after logging in.

#### Scenario: Not logged in
- **WHEN** a visitor without a session opens `/pipeline`
- **THEN** they are redirected to `/login`
- **AND** after a successful login they land on `/pipeline`

#### Scenario: Wrong password
- **WHEN** a user enters a wrong password
- **THEN** login fails with a Dutch error message that does not reveal whether the email address exists

### Requirement: Two roles
Every user SHALL have exactly one role: `verkoper` or `directie`. Only active users can log in. Deactivating a user SHALL end their access without deleting the companies they own.

#### Scenario: Deactivated user
- **GIVEN** directie has deactivated user "Bart Wouters"
- **WHEN** Bart tries to log in
- **THEN** access is refused

### Requirement: Verkoper sees own customers only
A verkoper SHALL see and change only the companies they own, together with those companies' contacts, deals, quote lines and reminders. This SHALL be enforced by the database, so a direct API call with the verkoper's session returns no other rows.

#### Scenario: Pipeline for a verkoper
- **GIVEN** Ines owns 12 companies and Bart owns 9
- **WHEN** Ines opens the pipeline
- **THEN** she sees only deals of her 12 companies, and the stage totals are computed from those deals only

#### Scenario: Direct URL to another verkoper's deal
- **WHEN** Ines opens `/deals/<id>` of a deal of a company Bart owns
- **THEN** she gets the "niet gevonden" page

#### Scenario: Direct database call
- **WHEN** a request with Ines' session selects all rows from `offertes` through the Supabase API
- **THEN** only deals of companies Ines owns are returned

### Requirement: Directie sees everything
A user with the role `directie` SHALL see and change all companies, contacts, deals, quotes and reminders. Directie SHALL be the only role that can edit the product catalog and manage users.

#### Scenario: Catalog edit by verkoper
- **WHEN** a verkoper tries to change a product price
- **THEN** the change is refused

### Requirement: User management by directie
Directie SHALL be able to invite a user by email with a name and role, change a user's role, deactivate a user, and transfer all companies of one user to another. There SHALL be no public sign-up.

#### Scenario: Transfer customers
- **WHEN** directie transfers all companies of Bart to Lien
- **THEN** Lien becomes the owner of those companies and their deals, and Bart no longer sees them

### Requirement: Logout
A logged-in user SHALL be able to log out from the header. Afterwards, every page asks for a login again.

#### Scenario: Logout
- **WHEN** the user clicks "Uitloggen"
- **THEN** the session ends and they see the login page
