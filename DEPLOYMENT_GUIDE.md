# THE MORNING EDITION — DEPLOYMENT & ENVIRONMENT CONFIGURATION GUIDE

This document details the configuration requirements for deploying **The Morning Edition** to Vercel with scheduled publishing automation via GitHub Actions.

---

## 1. Vercel Project Environment Variables

Configure these environment variables in your Vercel Project Dashboard (**Settings → Environment Variables**):

| Variable Name | Environment | Description | Example / Value |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Dev | The HTTPS URL of your Supabase project | `https://<your-project>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview, Dev | The public anon key (safe for browser client) | `<your-supabase-anon-key>` |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview, Dev | Server-side service role key (enables ingestion and publishing pipeline) | `<your-service-role-key>` |
| `GEMINI_API_KEY` | Production, Preview, Dev | Google Gemini API key for editorial synthesis & verification | `<your-gemini-api-key>` |
| `CRON_SECRET` | Production | Bearer token to protect the `/api/cron/publish` endpoint | `<your-secure-random-token>` |
| `PUBLISH_TIMEZONE` | Production, Preview, Dev | Publication schedule timezone | `Asia/Colombo` |

> [!WARNING]
> Never expose `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or `CRON_SECRET` to the client. Only variables prefixed with `NEXT_PUBLIC_` are bundled into the browser JavaScript.

---

## 2. GitHub Actions Secrets & Safeguard Variable

In your GitHub repository (**Settings → Secrets and variables → Actions**), configure the following for the automated daily publisher workflow (`.github/workflows/daily-edition.yml`):

| Type | Name | Description | Example / Target Value |
| :--- | :--- | :--- | :--- |
| Repository Secret | `CRON_SECRET` | Secret bearer token matching the `CRON_SECRET` configured in Vercel | Same token as configured in Vercel |
| Repository Secret | `PRODUCTION_URL` | The live URL of your deployed application on Vercel | `https://your-production-app.vercel.app` |
| Repository Variable | `ENABLE_DAILY_PUBLISH` | Safety switch required to enable scheduled daily cron runs | `true` |

---

## 3. Database Migrations Status

All database migrations must be applied in Supabase:
- `001_initial_schema.sql`: Core tables, indexes, RLS setup.
- `002_security_hardening.sql`: Security restrictions on public queries.
- `003_single_user_lockdown.sql`: Single-user lockdown, owner configuration.
- `004_authorize_second_owner.sql`: Multi-owner authorization safeguard.
- `005_add_daily_curiosity.sql`: Additive `daily_curiosity JSONB` column on `daily_editions`.

---

## 4. Automation Timing & Schedule Architecture

- **Ingestion & Editorial Preparation**: `00:45 UTC` (= `06:15 Asia/Colombo`).
- **Target Publication & Broad-Sheet Availability**: `01:30 UTC` (= `07:00 Asia/Colombo`).
- **Timing Safeguards**:
  - The publishing endpoint derives the publication date from `Asia/Colombo` calendar time.
  - An idempotency lock prevents re-publishing or corrupting an already published edition.
  - Concurrency checks prevent overlapping pipeline runs.
