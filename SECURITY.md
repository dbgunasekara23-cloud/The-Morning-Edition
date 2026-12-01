# Security & Privacy Policy — The Morning Edition

## Architecture Overview

**The Morning Edition** is open-source portfolio software designed with **private, single-owner deployment isolation**. Public access to this repository does **not** grant access to any deployed newspaper database, published editions, owner authentication accounts, or API keys.

### Core Safeguards

1. **Supabase Row Level Security (RLS)**:
   - Anonymous (`anon`) read/write access is revoked across `daily_editions`, `edition_articles`, `retrieved_articles`, `news_sources`, `generation_logs`, `saved_articles`, and `app_security_config`.
   - All table queries from the browser are restricted to authenticated users matching `public.is_authorized_owner()`.
   - Sign-ups and public registrations are expected to be disabled in the Supabase Auth dashboard.

2. **Server-Only Privileged Credentials**:
   - `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `CRON_SECRET` are strictly server-side environment variables and are never prefixed with `NEXT_PUBLIC_`.
   - Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (guarded by RLS) are exposed to the browser client.

3. **Authenticated Automation Endpoints**:
   - `/api/cron/publish` and `/api/ingest/preview` enforce constant-style `Authorization: Bearer <CRON_SECRET>` validation and reject query-string tokens or missing credentials with HTTP `401`.

4. **Zero-Persistence PWA Service Worker (`public/sw.js`)**:
   - Caches only static shell assets (`/icons/*`, `/manifest.*`, `/offline.html`).
   - Strictly bypasses cross-origin Supabase traffic, `/api/*` endpoints, and authenticated HTML navigation requests, falling back to a neutral `/offline.html` screen only when offline.

---

## Reporting a Security Issue

If you discover a potential vulnerability in the source code, RLS policies, service worker, or API authentication checks:

1. **Do not** open a public GitHub issue containing exploit details or exposed secrets.
2. Report findings privately via GitHub Security Advisories (**Security → Advisories → Report a vulnerability**).
3. Include steps to reproduce and affected file paths so the issue can be investigated and patched promptly.
