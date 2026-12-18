-- ============================================================================
-- MYVERSE — Phase 3: Core PostgreSQL Schema & Read-Only Public RLS
-- Execution order: Run 01_schema.sql FIRST in the Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Timestamp trigger helper
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. media_items table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  category text NOT NULL CHECK (
    category IN (
      'gaming',
      'anime',
      'manga-books',
      'movies',
      'dramas-series',
      'music'
    )
  ),
  title text NOT NULL,
  subtitle text,
  cover_url text NOT NULL,
  backdrop_url text,
  release_year integer NOT NULL CHECK (release_year >= 1900 AND release_year <= 2100),
  status text NOT NULL CHECK (
    status IN (
      'playing',
      'watching',
      'reading',
      'listening',
      'completed',
      'on-hold',
      'planned'
    )
  ),
  rating numeric(3, 1) CHECK (rating IS NULL OR (rating >= 0 AND rating <= 10)),
  is_favorite boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  wishlist_priority text CHECK (
    wishlist_priority IS NULL OR wishlist_priority IN ('Next Up', 'High', 'Medium')
  ),
  genres text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  description text NOT NULL,
  personal_review text,
  review_date date,
  completed_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_sample_data boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_media_items_updated_at ON public.media_items;
CREATE TRIGGER trg_media_items_updated_at
  BEFORE UPDATE ON public.media_items
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_media_items_slug ON public.media_items (slug);
CREATE INDEX IF NOT EXISTS idx_media_items_category ON public.media_items (category);
CREATE INDEX IF NOT EXISTS idx_media_items_status ON public.media_items (status);
CREATE INDEX IF NOT EXISTS idx_media_items_favorite ON public.media_items (is_favorite) WHERE is_favorite = true;
CREATE INDEX IF NOT EXISTS idx_media_items_featured ON public.media_items (is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_media_items_release_year ON public.media_items (release_year DESC);
CREATE INDEX IF NOT EXISTS idx_media_items_created_at ON public.media_items (created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. diary_entries table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.diary_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  entry_date date NOT NULL,
  description text NOT NULL,
  reflection text,
  image_url text,
  related_item_id uuid REFERENCES public.media_items (id) ON DELETE SET NULL,
  mood text NOT NULL,
  is_sample_data boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_diary_entries_updated_at ON public.diary_entries;
CREATE TRIGGER trg_diary_entries_updated_at
  BEFORE UPDATE ON public.diary_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_diary_entries_entry_date ON public.diary_entries (entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_diary_entries_related_item ON public.diary_entries (related_item_id);

-- ----------------------------------------------------------------------------
-- 4. owner_profile table (single-row / keyed configuration)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.owner_profile (
  id text PRIMARY KEY DEFAULT 'primary',
  display_name text NOT NULL,
  tagline text NOT NULL,
  bio text NOT NULL,
  avatar_url text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_placeholder boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_owner_profile_updated_at ON public.owner_profile;
CREATE TRIGGER trg_owner_profile_updated_at
  BEFORE UPDATE ON public.owner_profile
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) — Public Read-Only in Phase 3
--    All write operations (INSERT / UPDATE / DELETE) stay locked down until
--    Phase 4 adds authenticated owner policies.
-- ----------------------------------------------------------------------------
ALTER TABLE public.media_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_profile ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read-only media_items" ON public.media_items;
CREATE POLICY "Public read-only media_items"
  ON public.media_items
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read-only diary_entries" ON public.diary_entries;
CREATE POLICY "Public read-only diary_entries"
  ON public.diary_entries
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read-only owner_profile" ON public.owner_profile;
CREATE POLICY "Public read-only owner_profile"
  ON public.owner_profile
  FOR SELECT
  TO anon, authenticated
  USING (true);
