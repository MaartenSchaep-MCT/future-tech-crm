# Spec Delta

## ADDED Requirements

### Requirement: Reminder owner and origin
Every reminder SHALL have an owner (default: the owner of its deal) and an origin: `manueel` for reminders added by a user, or `automatisch` for reminders created by a follow-up rule. On the dashboard, automatic reminders SHALL show a small "auto" label, and each user's dashboard SHALL show only the reminders they own, except directie, who sees all.

#### Scenario: Automatic reminder on dashboard
- **GIVEN** the daily job created "Opvolgen offerte v2" for Ines
- **WHEN** Ines opens the dashboard
- **THEN** the reminder appears in the right section with an "auto" label
