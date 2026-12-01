<div align="center">
  <img src="public/icons/icon-192x192.png" alt="The Morning Edition Monogram" width="110" height="110" />
  <h1>The Morning Edition</h1>
  <p><strong><em>Veritas in Luce</em> — An AI-assisted, source-grounded daily digital broadsheet.</strong></p>
  <p>
    A private, automated morning newspaper that curates real journalism, synthesizes broadsheet summaries grounded in primary sources, and delivers a calm, finite edition every morning at <strong>07:00 Asia/Colombo</strong>.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 14" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Google_Gemini-GenAI-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Gemini" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/PWA-Installable-A65C3B?style=flat-square" alt="Progressive Web App" />
    <img src="https://img.shields.io/badge/GitHub_Actions-Scheduled_Cron-2088FF?style=flat-square&logo=githubactions&logoColor=white" alt="GitHub Actions" />
    <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>

  <p>
    <a href="#about-the-project">About</a> ·
    <a href="#key-features">Features</a> ·
    <a href="#application-screenshots">Screenshots</a> ·
    <a href="#system-architecture">Architecture</a> ·
    <a href="#ai-engineering">AI Engineering</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#security-and-privacy">Security</a> ·
    <a href="#testing">Testing</a>
  </p>
</div>

---

## About the Project

Modern news reading is often dominated by infinite algorithmic feeds, sensationalized headlines, and repetitive noise. **The Morning Edition** was built to replace endless feeds with a quiet, structured morning reading ritual inspired by classic print broadsheets.

Each morning ahead of **07:00 Asia/Colombo**, an automated ingestion and editorial pipeline gathers dispatches from curated RSS/Atom feeds and the Hacker News API, validates URLs and publication timestamps, removes duplicate coverage, and asks Google Gemini to synthesize concise, verifiable summaries anchored directly to their original publishers. Instead of asking the AI to invent news or generate unchecked claims, every article passes through schema validation and automated source-grounding audits before an edition is committed to Supabase PostgreSQL.

---

## Key Features

- **AI-Assisted News Curation & Summarization**: Structured editorial synthesis using `@google/genai` with low temperature (`0.2`), Zod schema enforcement, and automatic dry-run/raw-summary fallback resilience.
- **Source-Grounded Editorial Verification**: Numerical figures, statistical percentages, and named entities in generated prose are cross-checked against original retrieved source text (`auditSummaryGrounding`), falling back cleanly if grounding drops below threshold.
- **Automated Daily Publishing**: Triggered daily by GitHub Actions at `00:45 UTC` (`06:15 Asia/Colombo`) toward a `07:00 Asia/Colombo` edition target, guarded by Bearer auth, idempotency checks, and 15-minute concurrency locks.
- **Balanced Editorial Sections**:
  - **The Lead**: Primary high-signal featured dispatch with broadsheet drop-cap typography and contextual analysis.
  - **AI & Machine Learning**: Curated research and engineering coverage from ArXiv CS.AI, MIT Technology Review, and Hugging Face (`4–5` dispatches).
  - **Technology & Software**: Systems architecture, security, databases, and developer tooling from Hacker News, Ars Technica, and The Verge (`3–4` dispatches).
  - **World News**: Global developments from BBC World News and NPR World (`3` dispatches).
  - **Good News & Human Progress**: Broad, non-tech-dominated real-world stories covering animal rescue, kindness, community initiatives, culture, climate recovery, and education in warm, short-paragraph prose (`100–160` words).
  - **The Daily Curiosity**: A rotating, source-verified 35–65 word daily fact spanning 10 non-tech subjects (*Animals & Wildlife*, *Space & Astronomy*, *Food*, *Language*, *Nature*, *Human History*, *Geography*, *Art & Culture*, *Everyday Science*, and *Surprising Facts*).
  - **One Thing Worth Learning**: Focused foundational computer science and systems lesson with actionable takeaways.
- **Past Editions Archive**: Switch seamlessly between today's edition and the previous two `Asia/Colombo` calendar days.
- **Responsive Mobile App Experience**: Dedicated sticky mobile header, fixed bottom navigation bar (*Home*, *Sections*, *Archive*, *Settings*), slide-over sections drawer, and warm parchment editorial palette (`#F5EFE5` / `#FFFAF2` / `#A65C3B`).
- **Dark Mode**: System-aware and persistent reader theme switching (`#12171D` / `#1D252E` / `#EDF1F4`).
- **Progressive Web App (PWA)**: Installable manifest, custom monogram icons (standard, maskable, Apple touch icon), offline fallback page, and strict zero-persistence service worker.
- **Single-Owner Authentication & Database Security**: Enforced via Supabase Auth, PostgreSQL Row Level Security (RLS), and owner-verification functions.

---

## Application Screenshots

> [!NOTE]
> All screenshots below use **sanitized demonstration data** (`reader@morning-edition.demo`) and free-license photography from **Unsplash** so no private database editions, third-party news excerpts, or personal account details are exposed.

### Desktop Broadsheet Homepage

![Desktop Newspaper Homepage](docs/screenshots/01-desktop-homepage.png)

### Mobile App Experience & Dark Mode

<table>
  <tr>
    <td width="35%" align="center">
      <strong>Mobile App View</strong><br /><br />
      <img src="docs/screenshots/02-mobile-homepage.png" alt="Mobile Homepage" width="280" />
    </td>
    <td width="65%" align="center">
      <strong>Dark Mode Editorial Theme</strong><br /><br />
      <img src="docs/screenshots/03-desktop-dark-mode.png" alt="Desktop Dark Mode" />
    </td>
  </tr>
</table>

### Editorial Sections & Daily Features

<table>
  <tr>
    <td width="50%" align="center">
      <strong>AI &amp; Machine Learning</strong><br /><br />
      <img src="docs/screenshots/04-section-ai-ml.png" alt="AI & Machine Learning Section" />
    </td>
    <td width="50%" align="center">
      <strong>Technology &amp; Software</strong><br /><br />
      <img src="docs/screenshots/05-section-tech-software.png" alt="Technology & Software Section" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Good News &amp; Human Progress</strong><br /><br />
      <img src="docs/screenshots/06-section-good-news.png" alt="Good News & Human Progress Section" />
    </td>
    <td width="50%" align="center">
      <strong>The Daily Curiosity &amp; Learning Feature</strong><br /><br />
      <img src="docs/screenshots/07-section-daily-curiosity.png" alt="Daily Curiosity and One Thing Worth Learning" />
    </td>
  </tr>
</table>

### Past Editions Archive (Mobile Modal)

<p align="center">
  <img src="docs/screenshots/08-past-editions-archive.png" alt="Past Editions Archive Modal" width="320" />
</p>

---

## Technology Stack

| Layer | Technology / Package | Role in Project |
| :--- | :--- | :--- |
| **Framework** | Next.js (`^14.2.15`), React (`^18.3.1`) | App Router frontend, API routes (`/api/cron/publish`, `/api/ingest/preview`), and SSR/client broadsheet reader |
| **Language & Validation** | TypeScript (`^5.6.3`), Zod (`^4.6.7`) | End-to-end type safety and strict schema validation for ingested feeds and Gemini JSON outputs |
| **Styling & Icons** | Tailwind CSS (`^3.4.14`), Lucide React (`^0.453.0`) | Responsive newspaper grid, warm parchment & dark themes, serif/sans typographic scale |
| **AI Editorial Engine** | Google Gemini via `@google/genai` (`^3.4.0`) | Structured article synthesis, headline refinement, Educational Feature, and Daily Curiosity verification |
| **Feed Ingestion** | `fast-xml-parser` (`^5.12.1`) & Hacker News API | RSS/Atom XML parsing, `<content:encoded>` extraction, HTML entity decoding, and publisher attribution |
| **Database & Auth** | Supabase (`@supabase/supabase-js` `^2.119.0`), PostgreSQL | Edition/article storage, audit logs, Supabase Auth session handling, and single-owner RLS enforcement |
| **Automation** | GitHub Actions (`daily-edition.yml`) | Scheduled `00:45 UTC` (`06:15 Asia/Colombo`) cron dispatcher with retry backoff and `CRON_SECRET` auth |
| **Hosting & PWA** | Vercel, Web App Manifest, Service Worker | Production hosting, static asset CDN, standalone mobile installation, and neutral offline fallback |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Sources["1. Verified News & Fact Sources"]
        RSS["RSS / Atom Feeds<br/>(ArXiv, MIT Tech Review, BBC, NPR,<br/>Good News Network, Optimist Daily, Good Good Good)"]
        HN["Hacker News Top Stories API"]
        FACTS["Verified Reference URLs<br/>(NASA, NOAA, Weather.gov, Nobel Prize, Wikipedia)"]
    end

    subgraph Ingestion["2. News Retrieval & Validation"]
        RET["NewsRetrievalService"]
        VAL["URL, Timestamp & Freshness Validator"]
        DEDUP["Deduplicator<br/>(URL, SHA-256 Hash, Title & Jaccard Similarity)"]
        CLS["Category Classifier & Selector<br/>(selectBalancedEditorialEdition)"]
    end

    subgraph AI["3. AI Editorial & Grounding Pipeline"]
        GEM["GeminiEditorialClient<br/>(Structured JSON + Zod Schemas)"]
        GRD["auditSummaryGrounding<br/>(Numbers, Proper Nouns & Min Word Audit)"]
        CUR["curiosity-generator & educational-generator<br/>(Topic Rotation & Anti-Repetition)"]
    end

    subgraph Automation["4. Scheduled Automation"]
        GHA["GitHub Actions Cron<br/>(00:45 UTC / 06:15 Asia/Colombo)"]
        API["/api/cron/publish<br/>(Bearer CRON_SECRET Guard)"]
        PUB["PublishingService<br/>(Idempotency & 15m Concurrency Lock)"]
    end

    subgraph Data["5. Persistence & Security"]
        DB[("Supabase PostgreSQL<br/>(daily_editions, edition_articles,<br/>retrieved_articles, generation_logs)")]
        RLS["Supabase Auth & Single-Owner RLS<br/>(is_authorized_owner())"]
    end

    subgraph Client["6. Reader Application (Vercel)"]
        NEXT["Next.js 14 App & EditionLoader"]
        PWA["PWA Client + Service Worker (sw.js)<br/>(Caches Static Shell Only; Auth Always Network)"]
    end

    RSS --> RET
    HN --> RET
    RET --> VAL --> DEDUP --> CLS
    CLS --> GEM --> GRD
    FACTS --> CUR
    GEM --> CUR

    GHA -->|"POST + Bearer Token"| API --> PUB
    PUB --> RET
    PUB --> GEM
    PUB -->|"Atomic Draft -> Published"| DB

    DB --- RLS
    RLS --> NEXT --> PWA
```

---

## Automated Publishing Pipeline

1. **Scheduled Trigger (`.github/workflows/daily-edition.yml`)**:
   - Configured for **`00:45 UTC`** (**`06:15 Asia/Colombo`**) and manual `workflow_dispatch` runs (`force`, `targetDate`).
   - Guarded by repository variable `ENABLE_DAILY_PUBLISH == 'true'` so fresh forks or public clones never accidentally run scheduled triggers until configured with your own `PRODUCTION_URL` and `CRON_SECRET`.
   - Sends an authenticated `POST` request to `/api/cron/publish` with up to 3 retry attempts (30s backoff) to handle cold starts.
2. **Idempotency & Concurrency Protection (`PublishingService`)**:
   - Resolves the current calendar date strictly in `Asia/Colombo` (`getColomboDateString()`), preventing timezone drift if a GitHub-hosted runner experiences scheduling jitter.
   - Skips execution cleanly (`already_published`) if a published edition already exists for that Colombo date (unless `force: true`).
   - Checks `generation_logs` for an active `publishing-lock` within the last 15 minutes (`HTTP 409`) to prevent overlapping runs.
3. **Ingestion, Synthesis & Atomic Commit**:
   - Retrieves and validates articles across active feeds (`NewsRetrievalService`).
   - Compiles sections via `EditorialEngine.compileDraftEdition`, fetches recent curiosities via `getRecentCuriosities` to avoid repeats, synthesizes sections, stages the edition in `daily_editions` with `status = 'draft'`, links `edition_articles`, and promotes to `status = 'published'` targeting **07:00 Asia/Colombo**.
4. **Verified Production Status**:
   - In production, the scheduled `Daily Morning Edition Publisher` workflow has completed **9 consecutive scheduled runs successfully** (`2026-11-22` through `2026-11-30`), confirming automated end-to-end execution alongside Bearer auth rejection (`HTTP 401`) on unauthorized requests. *(Workflow timing logs reflect standard GitHub Actions runner queue offsets on shared UTC runners, handled safely by `Asia/Colombo` date locking.)*

---

## AI Engineering

| Safeguard | Implementation Detail |
| :--- | :--- |
| **Category-Specific Prompting** | `EditorialEngine.buildSynthesisPrompt` keeps a serious, analytical broadsheet voice for *The Lead*, *AI & ML*, *Tech & Software*, and *World News*, while switching to warm, accessible short-paragraph storytelling (`100–160` words) for *Good News & Human Progress*. |
| **Structured Output Validation** | `GeminiEditorialClient` requests `application/json` at `temperature: 0.2` and parses every response against strict Zod schemas (`EditorialArticleSchema`, `EducationalFeatureSchema`, `DailyCuriositySchema`). |
| **Source Grounding Audit** | `auditSummaryGrounding` flags summaries when source volume is `< 30` words, verifies numbers/percentages/currencies against the source text, and checks named-entity overlap. Severely ungrounded summaries (`score < 0.5`) automatically fall back to the verified `rawSummary`. |
| **Good News Topic Breadth** | `selectDiverseGoodNews` deprioritizes transcripts, weekly roundups, and listicles, elevates human/community/wildlife/nature/culture stories ahead of tech-heavy items, and favors publisher variety. |
| **Deduplication** | `deduplicateArticles` removes duplicate coverage across four passes: exact URL, SHA-256 `urlHash`, normalized headline match, and Jaccard token similarity (`>= 0.80`). |
| **Curiosity Rotation & Verification** | `curiosity-generator.ts` cycles day-by-day through 10 non-tech subjects, filters out headlines/URLs/topics used in recent editions, verifies reachability against primary source URLs (including Wikipedia REST summaries), and audits generated text (`32–72` words) before falling back to verified curated prose. |

> **Honest Note on Hallucination Mitigation**: Grounding audits, low temperature, schema validation, and immutable source URL enforcement substantially reduce fabrication risk and catch unsupported numbers or entity drift. However, automated heuristic checks cannot guarantee zero subtle paraphrasing errors in every edge case; primary source links accompany every card so readers can inspect the original dispatch directly.

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended) and **npm**
- A **Supabase** project (PostgreSQL + Auth)
- A **Google Gemini** API key

### 1. Clone and Install

```bash
git clone https://github.com/<your-username>/The-Morning-Edition.git
cd The-Morning-Edition
npm install
```

### 2. Configure Environment Variables

Copy the template and replace every placeholder with your own credentials (never commit `.env.local`):

```bash
cp .env.example .env.local
```

Required variables in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase project URL and public anon key (protected by RLS).
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only key used exclusively by backend ingestion and publishing services.
- `GEMINI_API_KEY` & `GEMINI_MODEL` — Google Gemini credentials (`gemini-3.5-flash-lite` configured by default).
- `CRON_SECRET` — Random high-entropy Bearer token protecting `/api/cron/publish` and `/api/ingest/preview`.
- `PUBLISH_TIMEZONE` — Configured as `Asia/Colombo`.

### 3. Set Up Supabase

1. From an empty database, run [`supabase/complete_schema.sql`](supabase/complete_schema.sql) in the Supabase SQL Editor, followed by incremental migrations [`003_single_user_lockdown.sql`](supabase/migrations/003_single_user_lockdown.sql), [`004_authorize_second_owner.sql`](supabase/migrations/004_authorize_second_owner.sql) (optional for a second reader), and [`005_add_daily_curiosity.sql`](supabase/migrations/005_add_daily_curiosity.sql) — or apply `supabase/migrations/001` through `005` sequentially. Replace the placeholder `<...>` values with your Supabase Auth user UID.
2. Disable public sign-ups in **Supabase Authentication → Providers → Email**.

### 4. Run Locally & Build

```bash
# Start local development server
npm run dev

# Type-check and build for production
npx tsc --noEmit
npm run build
```

---

## Security and Privacy

**Public source code does not grant access to any deployed newspaper instance or database.** Every production deployment maintains strict separation of data and credentials:

- **Supabase Row Level Security (RLS)**: Anonymous (`anon`) access to `daily_editions`, `edition_articles`, `retrieved_articles`, `news_sources`, `generation_logs`, `saved_articles`, and `app_security_config` is revoked. Only authenticated users matching `public.is_authorized_owner()` receive rows.
- **Protected Publishing & Preview APIs**: `/api/cron/publish` and `/api/ingest/preview` reject missing, malformed, or query-string tokens with `HTTP 401 Unauthorized`, accepting only `Authorization: Bearer <CRON_SECRET>`.
- **Server-Only Secret Isolation**: `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `CRON_SECRET` never use the `NEXT_PUBLIC_` prefix and are never shipped to client bundles.
- **PWA Caching Boundaries (`public/sw.js`)**: Only static shell files (`/icons/*`, `/manifest.*`, `/offline.html`) are cached. Cross-origin Supabase requests, `/api/*` endpoints, and authenticated HTML navigation requests always hit the network, falling back to `/offline.html` solely when offline.

See [SECURITY.md](SECURITY.md) for full details and vulnerability reporting instructions.

---

## Project Structure

```text
The-Morning-Edition/
├── .github/workflows/
│   └── daily-edition.yml          # Scheduled 00:45 UTC (06:15 Asia/Colombo) cron publisher
├── docs/screenshots/              # Sanitized desktop, mobile, dark mode & section screenshots
├── public/
│   ├── icons/                     # 192x192, 512x512, maskable 512x512, 180x180 Apple touch icons
│   ├── manifest.webmanifest       # PWA manifest (paired with manifest.json)
│   ├── offline.html               # Warm editorial offline fallback page
│   └── sw.js                      # Static-shell-only service worker (zero auth/API caching)
├── scripts/                       # Validation, security, ingestion & editorial test scripts
├── src/
│   ├── app/
│   │   ├── api/cron/publish/      # Protected daily edition publisher endpoint
│   │   ├── api/ingest/preview/    # Protected ingestion preview endpoint
│   │   ├── layout.tsx             # Root layout, theme boot script & PWA metadata
│   │   └── page.tsx               # Broadsheet home, auth gate & responsive layout
│   ├── components/                # Masthead, LeadStory, ArticleCard, DailyCuriosity, mobile nav & modals
│   ├── data/mock-edition.ts       # Demonstration dataset for offline/unit validation
│   ├── lib/
│   │   ├── editorial/             # Gemini client, editorial pipeline, grounding checker, ranking & curiosity
│   │   ├── news/                  # Sources, RSS/Atom/HN adapters, validators, classifier & deduplicator
│   │   ├── publishing/            # EditionLoader, PublishingService & Asia/Colombo timezone utilities
│   │   └── supabase/              # Browser Supabase client
│   └── types/newspaper.ts         # Core TypeScript domain types
├── supabase/
│   ├── complete_schema.sql        # Consolidated PostgreSQL tables & baseline RLS
│   └── migrations/                # Incremental migrations (001 through 005)
├── .env.example                   # Safe environment variable template
├── DEPLOYMENT_GUIDE.md            # Vercel + GitHub Actions deployment checklist
└── SECURITY.md                    # Security architecture & disclosure policy
```

---

## Testing

| Command | Scope | Database Behavior | Verified Result |
| :--- | :--- | :--- | :--- |
| `npx tsc --noEmit` | Full TypeScript static type check | None | Passed (`0` errors) |
| `npm run build` | Next.js production compile & bundle check | None | Passed |
| `npm test` | Phase 1 validation suite (`scripts/test-runner.js`) on mock schema & tokens | None | Passed |
| `npm run test:phase2` | Phase 2 RSS/HN adapters, URL/timestamp checks, deduplication & live feeds (`scripts/test-phase2.ts`) | Dry-run safe | Passed (`11/11`) |
| `npm run test:phase3` | Phase 3 grounding audit, Zod schemas, ranking, educational feature & draft pipeline (`scripts/test-phase3.ts`) | Dry-run safe | Passed (`10/10`) |
| `npm run test:phase4` | End-to-end automated publishing, idempotency & RLS check (`scripts/test-phase4.ts`) | **Writes to configured Supabase** | Use test DB only |

> [!WARNING]
> Running `npm run test:phase4` (or `npx tsx scripts/verify-live-lockdown.ts`) interacts with the Supabase project configured in `.env.local` and will execute live edition commits/log inserts. Always point `.env.local` to an isolated staging or test Supabase project before running live database integration suites.

---

## Roadmap

Planned enhancements for future releases (not yet implemented):

- **Expanded Daily Curiosity Catalog**: Grow the verified multi-subject catalog beyond the current 20 seeds and add optional curated museum/observatory RSS discovery.
- **Resilient Positive News Sourcing**: Add proxy/mirror support or additional open-access solutions-journalism feeds for regions or feeds that rate-limit automated requests.
- **Saved Bookmarks UI**: Surface a dedicated personal reading list view backed by the existing `saved_articles` PostgreSQL table and RLS policies.
- **Accessibility & Reader Polish**: Add automated WCAG contrast audits across theme updates and expanded keyboard shortcut navigation in desktop reader modals.

---

## License and Acknowledgments

- **License**: No open-source `LICENSE` file is currently attached to this repository while repository licensing is pending confirmation. Until a license file is added, standard default copyright applies.
- **Technologies**: Built with [Next.js](https://nextjs.org/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/), [Supabase](https://supabase.com/), [Google Gemini (`@google/genai`)](https://ai.google.dev/), [Lucide Icons](https://lucide.dev/), [Zod](https://zod.dev/), and [Vercel](https://vercel.com/).
- **Editorial & Fact Sources**: Original news reporting, headlines, photography, and reference extracts remain the sole property of their respective publishers and institutions (including ArXiv/Cornell University, MIT Technology Review, Hugging Face, Hacker News / external authors, Ars Technica, The Verge, BBC World News, NPR, Good News Network, The Optimist Daily, Good Good Good, NASA, NOAA, the National Weather Service, the Nobel Prize Foundation, and Wikipedia). *The Morning Edition* attributes every dispatch directly to its primary source URL and claims no ownership over third-party content.
