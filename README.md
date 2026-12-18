# MYVERSE — Personal Entertainment Universe

> *"Your World. Your Stories. Your Memories."*

MYVERSE is a cosmic, anime-inspired personal entertainment portfolio designed to document and showcase games, anime, manga, books, movies, dramas, and music in a curated personal observatory.

This repository currently implements **Phases 1–4**:
- **Phase 1:** Cosmic Design System, 3-Stage Arrival Experience, Persistent Sidebar & Mobile Drawer, and Homepage.
- **Phase 2:** Full Collection Interfaces (`/gaming`, `/anime`, `/manga-books`, `/movies`, `/dramas-series`, `/music`), Item Details (`/item/[slug]`), and Special Sections (`/favorites`, `/reviews`, `/diary`, `/timeline`, `/wishlist`, `/statistics`).
- **Phase 3:** Supabase PostgreSQL schema, Storage buckets, read-only Row Level Security (RLS), async repository layer with explicit `supabase` / `sample` / `error` modes, and Next.js 16 session-cookie refresh (`src/proxy.ts`).
- **Phase 4:** Single-owner Email/Password authentication (`/admin/login`), protected Owner Admin Dashboard (`/admin`, `/admin/media`, `/admin/diary`, `/admin/profile`), server-side UID verification (`ADMIN_OWNER_USER_ID`), publish/unpublish visibility, and protected Storage uploads.

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (verified with `v24.14.0`)
- **npm** `10+` (verified with `11.9.0`)

### Installation

```bash
npm install
```

### Running Locally (Sample Preview Mode)

When Supabase environment variables are not set, MYVERSE automatically runs in **Sample Preview Mode** using the isolated dataset in `src/data/sample/sampleUniverse.ts`, clearly labeled across the UI.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Linting

```bash
npm run lint
npm run build
npm run start
```

---

## Supabase Setup (Phase 3)

### 1. Create a Supabase Project & Configure `.env.local`

1. Create a new project in [Supabase](https://supabase.com/).
2. In **Project Settings → API**, copy your **Project URL** and **Publishable key** (replaces the legacy anon key).
3. Copy `.env.example` to `.env.local` and fill in your values (never commit `.env.local`, and never put secret/service-role keys in `NEXT_PUBLIC_*` variables):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### 2. Run SQL Scripts in Order

Open the **Supabase SQL Editor** and execute the scripts in `supabase/` in exact order:

1. `supabase/01_schema.sql` — Creates `media_items`, `diary_entries`, `owner_profile`, `updated_at` triggers, indexes, and enables strict **public read-only RLS** (`SELECT` only for `anon`/`authenticated`; all writes stay locked down until Phase 4).
2. `supabase/02_storage.sql` — Creates the public-read `media-covers` and `owner-assets` Storage buckets with scoped `SELECT` policies.
3. `supabase/03_seed_sample.sql` *(optional)* — Seeds the sample items (`is_sample_data = true`), sample diary entries, and placeholder owner profile (`is_placeholder = true`).
4. `supabase/04_clear_sample.sql` *(later cleanup)* — Safely deletes only rows where `is_sample_data = true` (and `is_placeholder = true`), preserving real owner entries.

### 3. Preview Mode vs. Live Supabase Mode

- **Unconfigured (`!NEXT_PUBLIC_SUPABASE_URL` or `!NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`):** Runs in `sample` mode using `src/data/sample/sampleUniverse.ts` with **Sample Preview** badges.
- **Configured & Healthy (`source = "supabase"`):** Fetches live rows from PostgreSQL under RLS. If a table has 0 rows, an honest cosmic empty state is rendered—sample data is never mixed in silently. If `is_sample_data = true` rows are present from `03_seed_sample.sql`, **Sample Seed** badges remain visible until cleared.
- **Configured & Unreachable (`source = "error"`):** Displays a calm database connection error state without masking failures with fake sample data.

### Optional Owner Configuration (`.env.local`)

When `owner_profile` has not been seeded or modified in Supabase yet, MYVERSE falls back to `src/config/owner.ts` and these optional env vars:

```env
NEXT_PUBLIC_OWNER_NAME="Your Real Name"
NEXT_PUBLIC_OWNER_HANDLE="@yourhandle"
NEXT_PUBLIC_OWNER_HEADLINE="Curator of Worlds, Stories & Late-Night Soundtracks"
NEXT_PUBLIC_OWNER_BIO="Your personal introduction here."
NEXT_PUBLIC_OWNER_LOCATION="Your City · Personal Cosmos"
NEXT_PUBLIC_OWNER_QUOTE="Your favorite quote here."
NEXT_PUBLIC_OWNER_AVATAR_URL="/images/owner-placeholder.jpg"
```

---

## Project Structure

```text
supabase/                  # Ordered PostgreSQL schema, RLS, storage & sample seed SQL scripts
src/
├── proxy.ts               # Next.js 16 non-blocking Supabase session refresh readiness (Phase 4)
├── app/
│   ├── api/search/        # Read-only search route handler for GlobalSearchModal
│   ├── item/[slug]/       # Dynamic item details with Cache Components streaming & notFound()
│   └── ...                # Async Server Component pages (Home, collections & special views)
├── components/
│   ├── collections/       # CollectionExplorer, CollectionToolbar, Grid/List, ItemDetailView
│   ├── home/              # Welcome banner, owner card, global search, stats, shelves, diary
│   ├── intro/             # Stage 1 CinematicIntro, Stage 2 PersonalIntro, StageOrchestrator
│   ├── layout/            # AppShell, Sidebar, MobileDrawer, TopBar, CosmicBackdrop
│   ├── special/           # Favorites, Reviews, Diary, Timeline, Wishlist, Statistics
│   └── ui/                # CosmicCard, GlowButton, StatusBadge, RatingDisplay, DataStateNotice
├── config/                # Configurable owner profile & sidebar navigation metadata
├── context/               # VisitorPreferencesProvider (intro preference, reduced motion, audio, sidebar)
├── data/sample/           # Isolated sample dataset (used only when Supabase is unconfigured)
├── lib/
│   ├── repositories/      # Async server repository (supabase / sample / error contract)
│   ├── supabase/          # Env config, browser client, server/public clients & DB mappers
│   └── universeFormatters.ts # Client-safe labels, filters & dynamic stats derivation
└── types/                 # Shared TypeScript domain interfaces
```

---

## Roadmap

- **Phase 1 (Complete):** Frontend foundation, visual experience, 3-stage arrival, responsive shell & homepage.
- **Phase 2 (Complete):** Full collection pages, category-specific filters/sorting, item detail views, and special features.
- **Phase 3 (Complete):** Supabase PostgreSQL schema, Storage buckets, read-only RLS, and live async data layer.
- **Phase 4 (Complete):** Protected private Owner Admin dashboard with Supabase Auth, `ADMIN_OWNER_USER_ID` server enforcement & owner RLS policies.
- **Phase 5 (Next):** Advanced visual features (Universe Map, Mood Library, Year in Review).
- **Phase 6:** End-to-end testing and Vercel deployment.
