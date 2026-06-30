# Vacancy Tracker

Mobile-friendly MVP for tracking public DOU and Djinni vacancies you applied to.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn-style UI components
- Prisma
- Supabase Postgres
- GitHub Actions scheduled jobs
- Telegram notifications

## Environment

Copy `.env.example` to `.env` locally and configure the same variables in Vercel:

```txt
DATABASE_URL=
DIRECT_URL=
APP_PASSWORD=
AUTH_SECRET=
CRON_SECRET=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
VACANCY_CHECK_BATCH_SIZE=100
VACANCY_CHECK_CONCURRENCY=5
```

Checker tuning variables are optional. `VACANCY_CHECK_BATCH_SIZE` controls how many active vacancies are selected per cron run. `VACANCY_CHECK_CONCURRENCY` controls how many public vacancy pages are fetched in parallel.

For GitHub Actions, add repository secrets:

```txt
APP_URL=https://your-vercel-app.vercel.app
CRON_SECRET=the-same-value-as-vercel
```

## Development

```bash
pnpm install
pnpm prisma:generate
pnpm dev
```

## Database

Run migrations against Supabase with:

```bash
pnpm prisma:deploy
```

For local schema changes during development:

```bash
pnpm prisma:migrate
```

## Verification

```bash
pnpm lint
pnpm build
```
