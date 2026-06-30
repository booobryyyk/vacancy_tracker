# Vacancy Tracker MVP Plan

## Goal

Build a mobile-friendly web app for tracking vacancies that have been applied to. The app should periodically check vacancy availability and automatically mark vacancies as `Closed by company` when the public vacancy page is removed, deactivated, not found, or clearly closed.

## Target Sources

- DOU
- Djinni

The MVP will not log in to DOU or Djinni. It will only work with public vacancy URLs that are manually added by the user.

## Tech Stack

- Next.js with App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Prisma
- Supabase Postgres
- pnpm
- zod for validation
- cheerio for parsing public vacancy pages

Additional libraries may be added when needed, but keep the MVP small and focused.

## Hosting

- App hosting: Vercel
- Database: Supabase Postgres
- Scheduled jobs: GitHub Actions calling protected Vercel API endpoints

## Authentication

Use simple password-based access for the MVP.

Expected environment variables:

```txt
APP_PASSWORD=
AUTH_SECRET=
```

Authentication should use an HTTP-only cookie. The app is intended for personal use, so avoid adding a full user/account system unless explicitly needed later.

## Cron Protection

Scheduled endpoints must be protected with a shared secret.

Expected environment variable:

```txt
CRON_SECRET=
```

GitHub Actions should send:

```txt
Authorization: Bearer <CRON_SECRET>
```

## Telegram Notifications

Send Telegram messages when a vacancy is automatically marked as `Closed by company`.

Also support a daily summary notification for vacancies closed during the day.

Expected environment variables:

```txt
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

## Database

Expected Prisma models:

- `Vacancy`
- `VacancyStatusHistory`

Vacancy fields should include:

- URL
- Source: `DOU`, `DJINNI`, `OTHER`
- Title
- Company
- Tech stack
- Applied date
- Status
- Notes
- Last checked date
- Closed detected date
- Created date
- Updated date

Statuses:

- `APPLIED`
- `INTERVIEW`
- `TEST_TASK`
- `OFFER`
- `REJECTED`
- `CLOSED_BY_COMPANY`
- `ARCHIVED`

The applied date should default to the date when the vacancy is added, but it must remain editable.

Closed vacancies must remain manually editable, including changing the status back to another value.

## Project Structure

Frontend logic belongs in `components`.

Shared UI components belong in `components/ui`.

Feature-specific frontend modules should have their own directories under `components`.

Server logic belongs in `server` and must be split into repositories and services.

Planned structure:

```txt
app/
  login/
  vacancies/
  api/
    cron/
      check-vacancies/
      daily-summary/

components/
  ui/
  auth/
  vacancies/
  layout/

server/
  prisma.ts
  repositories/
    vacancy.repository.ts
    status-history.repository.ts
  services/
    auth.service.ts
    vacancy.service.ts
    vacancy-checker.service.ts
    vacancy-parser.service.ts
    telegram.service.ts

prisma/
  schema.prisma

.github/
  workflows/
    check-vacancies.yml
    daily-summary.yml
```

## Server Layers

Repositories should be responsible for database access only.

Services should contain application logic, including:

- Authentication/session handling
- Vacancy creation and updates
- Public vacancy page parsing
- Availability checks
- Status transitions
- Telegram notifications

Initialize the Prisma client in:

```txt
server/prisma.ts
```

## Core MVP Flows

### Add Vacancy

1. User pastes a DOU or Djinni vacancy URL.
2. App detects the source from the URL.
3. Server fetches the public vacancy page.
4. Parser tries to extract title, company, and tech stack.
5. Applied date defaults to today.
6. Vacancy is saved with status `APPLIED`.

### Check Vacancy Availability

1. GitHub Actions calls `/api/cron/check-vacancies` every few hours.
2. Endpoint validates `CRON_SECRET`.
3. App checks all active vacancies.
4. If a vacancy page is removed, not found, deactivated, or clearly closed, mark it as `CLOSED_BY_COMPANY`.
5. Create a status history record.
6. Send a Telegram notification.

### Daily Summary

1. GitHub Actions calls `/api/cron/daily-summary` once per day.
2. Endpoint validates `CRON_SECRET`.
3. App sends a Telegram summary of vacancies marked `Closed by company` during that day.

## GitHub Actions Schedules

Vacancy checker example:

```yml
on:
  schedule:
    - cron: "0 */3 * * *"
  workflow_dispatch:
```

Daily summary example:

```yml
on:
  schedule:
    - cron: "0 18 * * *"
  workflow_dispatch:
```

GitHub cron uses UTC and does not guarantee exact execution time, which is acceptable for this MVP.

## UI Requirements

- Mobile-first layout
- Vacancy list
- Add vacancy form
- Edit vacancy form
- Status/source filters
- Status badges
- Notes field
- Simple, practical interface over a complex dashboard

## MVP Constraints

- No DOU/Djinni login for now
- No automatic import from accounts or email for now
- No multi-user account system for now
- Keep implementation minimal and maintainable
- Prefer small, direct services and repositories over unnecessary abstractions
