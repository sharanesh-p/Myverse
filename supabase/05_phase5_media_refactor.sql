-- ============================================================================
-- MYVERSE — Phase 5: 7-Category Media Refactor, Characters/Quotes & Private Audio
-- ============================================================================
-- IMPORTANT:
-- 1. Before running in the Supabase SQL Editor, replace
--    REPLACE_WITH_ADMIN_OWNER_USER_ID below with your Auth Owner UUID
--    (the value of ADMIN_OWNER_USER_ID in your .env.local).
-- 2. This script is wrapped in a transaction (BEGIN / COMMIT) and is idempotent.
-- 3. It snapshots existing media_items once into a private backup table before
--    applying updates and preserves all IDs, slugs, covers, timestamps, and
--    diary_entries foreign keys.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 0. Snapshot existing media_items once for safe recovery (SQL-editor only)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.media_items_pre_refactor_backup') IS NULL THEN
    CREATE TABLE public.media_items_pre_refactor_backup AS
    SELECT * FROM public.media_items;

    ALTER TABLE public.media_items_pre_refactor_backup
      ADD PRIMARY KEY (id);

    ALTER TABLE public.media_items_pre_refactor_backup
      ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

REVOKE ALL ON TABLE public.media_items_pre_refactor_backup
  FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. Drop legacy/named constraints idempotently & relax rigid column rules
-- ----------------------------------------------------------------------------
-- Drop explicitly named constraints first so repeat runs never conflict
ALTER TABLE public.media_items
  DROP CONSTRAINT IF EXISTS media_items_category_check,
  DROP CONSTRAINT IF EXISTS media_items_release_year_check,
  DROP CONSTRAINT IF EXISTS media_items_status_check,
  DROP CONSTRAINT IF EXISTS media_items_legacy_category_archived_check,
  DROP CONSTRAINT IF EXISTS media_items_related_anime_not_self_check,
  DROP CONSTRAINT IF EXISTS media_items_audio_path_music_only_check;

-- Also drop any earlier auto-named inline CHECK constraints on those columns
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.media_items'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%category%'
        OR pg_get_constraintdef(oid) ILIKE '%release_year%'
        OR pg_get_constraintdef(oid) ILIKE '%status%'
      )
  LOOP
    EXECUTE format(
      'ALTER TABLE public.media_items DROP CONSTRAINT IF EXISTS %I',
      r.conname
    );
  END LOOP;
END $$;

ALTER TABLE public.media_items
  ALTER COLUMN release_year DROP NOT NULL,
  ALTER COLUMN status DROP NOT NULL,
  ALTER COLUMN description DROP NOT NULL;

ALTER TABLE public.media_items
  ADD CONSTRAINT media_items_category_check
  CHECK (
    category IN (
      'gaming',
      'anime',
      'manga',
      'movies',
      'web-series',
      'dramas',
      'music',
      -- Legacy combined categories kept strictly for unpublished archived records
      'manga-books',
      'dramas-series'
    )
  );

ALTER TABLE public.media_items
  ADD CONSTRAINT media_items_release_year_check
  CHECK (
    release_year IS NULL
    OR (release_year >= 1900 AND release_year <= 2100)
  );

ALTER TABLE public.media_items
  ADD CONSTRAINT media_items_status_check
  CHECK (
    status IS NULL
    OR status IN (
      'playing',
      'watching',
      'reading',
      'listening',
      'completed',
      'on-hold',
      'planned'
    )
  );

-- ----------------------------------------------------------------------------
-- 2. Add Manga -> Anime link, Music audio_path, and relationship integrity
-- ----------------------------------------------------------------------------
ALTER TABLE public.media_items
  ADD COLUMN IF NOT EXISTS related_anime_id uuid
    REFERENCES public.media_items (id) ON DELETE SET NULL;

ALTER TABLE public.media_items
  ADD COLUMN IF NOT EXISTS audio_path text;

ALTER TABLE public.media_items
  ADD CONSTRAINT media_items_related_anime_not_self_check
  CHECK (
    related_anime_id IS NULL
    OR (related_anime_id <> id AND category = 'manga')
  );

ALTER TABLE public.media_items
  ADD CONSTRAINT media_items_audio_path_music_only_check
  CHECK (
    audio_path IS NULL
    OR (
      category = 'music'
      AND char_length(trim(audio_path)) > 0
      AND audio_path !~ '^(/|https?://)'
    )
  );

CREATE INDEX IF NOT EXISTS idx_media_items_related_anime
  ON public.media_items (related_anime_id)
  WHERE related_anime_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_media_items_audio_path
  ON public.media_items (audio_path)
  WHERE audio_path IS NOT NULL;

CREATE OR REPLACE FUNCTION public.validate_related_anime_link()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.related_anime_id IS NOT NULL THEN
    IF NEW.category <> 'manga' THEN
      RAISE EXCEPTION 'Only manga entries can connect to a related anime entry.';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM public.media_items target
      WHERE target.id = NEW.related_anime_id
        AND target.category = 'anime'
    ) THEN
      RAISE EXCEPTION 'related_anime_id must reference an existing anime entry.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_media_items_validate_related_anime ON public.media_items;
CREATE TRIGGER trg_media_items_validate_related_anime
  BEFORE INSERT OR UPDATE OF related_anime_id, category
  ON public.media_items
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_related_anime_link();

-- ----------------------------------------------------------------------------
-- 3. Apply approved existing sample record migrations (preserve IDs/FKs/assets)
-- ----------------------------------------------------------------------------
-- Crescent Library of Ash -> manga
UPDATE public.media_items
SET category = 'manga'
WHERE id = 'd2e0df79-45e8-4ef4-af21-1d2d2b168743'
  AND slug = 'crescent-library-of-ash'
  AND category = 'manga-books';

-- The Glass Cartographer -> preserve and archive as unpublished legacy entry
UPDATE public.media_items
SET is_published = false
WHERE id = '1c2d51a2-8763-4c85-b849-18b850e09eb5'
  AND slug = 'the-glass-cartographer'
  AND category = 'manga-books'
  AND is_published IS DISTINCT FROM false;

-- Architects of the Violet Dome -> preserve and archive as unpublished legacy entry
UPDATE public.media_items
SET is_published = false
WHERE id = '377de0c8-0bcd-4bc9-b9fc-0a3040fb006a'
  AND slug = 'architects-of-the-violet-dome'
  AND category = 'manga-books'
  AND is_published IS DISTINCT FROM false;

-- Signal Between Seasons -> dramas
UPDATE public.media_items
SET category = 'dramas'
WHERE id = '109bd06a-c3e5-409d-bb83-48029d93a3fd'
  AND slug = 'signal-between-seasons'
  AND category = 'dramas-series';

-- Midnight Station Platform 9 -> web-series
UPDATE public.media_items
SET category = 'web-series'
WHERE id = '19e1d2ac-6649-4bd9-a31a-ce5ab1f05903'
  AND slug = 'midnight-station-platform-9'
  AND category = 'dramas-series';

-- Enforce that legacy combined categories can NEVER be published publicly
ALTER TABLE public.media_items
  ADD CONSTRAINT media_items_legacy_category_archived_check
  CHECK (
    category NOT IN ('manga-books', 'dramas-series')
    OR is_published = false
  );

-- Verify zero dramas-series rows and zero published legacy rows remain
DO $$
DECLARE
  v_bad_count integer;
BEGIN
  SELECT count(*) INTO v_bad_count
  FROM public.media_items
  WHERE category = 'dramas-series'
     OR (category IN ('manga-books', 'dramas-series') AND is_published = true);

  IF v_bad_count > 0 THEN
    RAISE EXCEPTION 'Migration check failed: % unexpected published or dramas-series legacy row(s) found.', v_bad_count;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 4. Create anime_characters & character_quotes + bidirectional integrity
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.anime_characters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anime_id uuid NOT NULL REFERENCES public.media_items (id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) > 0),
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_anime_characters_anime_id
  ON public.anime_characters (anime_id, sort_order, created_at);

DROP TRIGGER IF EXISTS trg_anime_characters_updated_at ON public.anime_characters;
CREATE TRIGGER trg_anime_characters_updated_at
  BEFORE UPDATE ON public.anime_characters
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.validate_anime_character_parent()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.media_items m
    WHERE m.id = NEW.anime_id
      AND m.category = 'anime'
  ) THEN
    RAISE EXCEPTION 'Favourite characters may only belong to entries in the anime category.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_anime_characters_validate_parent ON public.anime_characters;
CREATE TRIGGER trg_anime_characters_validate_parent
  BEFORE INSERT OR UPDATE OF anime_id
  ON public.anime_characters
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_anime_character_parent();

-- Prevent changing an anime entry's category while characters or manga link to it
CREATE OR REPLACE FUNCTION public.prevent_anime_category_change_when_linked()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF OLD.category = 'anime' AND NEW.category <> 'anime' THEN
    IF EXISTS (
      SELECT 1
      FROM public.anime_characters c
      WHERE c.anime_id = OLD.id
    ) THEN
      RAISE EXCEPTION 'Cannot change category away from anime while favourite characters are attached to this entry.';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM public.media_items m
      WHERE m.related_anime_id = OLD.id
    ) THEN
      RAISE EXCEPTION 'Cannot change category away from anime while manga entries remain connected to this entry.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_media_items_prevent_anime_reclassify ON public.media_items;
CREATE TRIGGER trg_media_items_prevent_anime_reclassify
  BEFORE UPDATE OF category
  ON public.media_items
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_anime_category_change_when_linked();

CREATE TABLE IF NOT EXISTS public.character_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES public.anime_characters (id) ON DELETE CASCADE,
  quote_text text NOT NULL CHECK (char_length(trim(quote_text)) > 0),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_character_quotes_character_id
  ON public.character_quotes (character_id, sort_order, created_at);

DROP TRIGGER IF EXISTS trg_character_quotes_updated_at ON public.character_quotes;
CREATE TRIGGER trg_character_quotes_updated_at
  BEFORE UPDATE ON public.character_quotes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Explicit PostgreSQL role privileges (RLS below enforces row/owner rules)
REVOKE ALL ON TABLE public.anime_characters FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.character_quotes FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.anime_characters TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.anime_characters TO authenticated;

GRANT SELECT ON TABLE public.character_quotes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.character_quotes TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. Create private music-audio storage bucket (25 MB limit per audio file)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'music-audio',
  'music-audio',
  false,
  26214400, -- 25 MB limit
  ARRAY[
    'audio/mpeg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/wav',
    'audio/x-wav',
    'audio/ogg',
    'audio/flac',
    'audio/x-flac',
    'audio/aac',
    'audio/webm'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- 6. RLS Policies for anime_characters, character_quotes, and music-audio
-- ----------------------------------------------------------------------------
ALTER TABLE public.anime_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.character_quotes ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  -- REPLACE_WITH_ADMIN_OWNER_USER_ID: paste your ADMIN_OWNER_USER_ID UUID here
  v_owner_uid text := 'REPLACE_WITH_ADMIN_OWNER_USER_ID';
BEGIN
  IF v_owner_uid = 'REPLACE_WITH_ADMIN_OWNER_USER_ID'
     OR v_owner_uid !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RAISE EXCEPTION 'Replace REPLACE_WITH_ADMIN_OWNER_USER_ID in 05_phase5_media_refactor.sql with your valid Supabase Auth owner UUID before executing.';
  END IF;

  -- anime_characters policies
  DROP POLICY IF EXISTS "Public read published anime characters" ON public.anime_characters;
  CREATE POLICY "Public read published anime characters"
    ON public.anime_characters
    FOR SELECT
    TO anon, authenticated
    USING (
      EXISTS (
        SELECT 1
        FROM public.media_items m
        WHERE m.id = anime_characters.anime_id
          AND m.category = 'anime'
          AND m.is_published = true
      )
    );

  DROP POLICY IF EXISTS "Owner full access anime characters" ON public.anime_characters;
  EXECUTE format(
    'CREATE POLICY "Owner full access anime characters"
       ON public.anime_characters
       FOR ALL
       TO authenticated
       USING (auth.uid() = %L::uuid)
       WITH CHECK (auth.uid() = %L::uuid)',
    v_owner_uid,
    v_owner_uid
  );

  -- character_quotes policies
  DROP POLICY IF EXISTS "Public read published character quotes" ON public.character_quotes;
  CREATE POLICY "Public read published character quotes"
    ON public.character_quotes
    FOR SELECT
    TO anon, authenticated
    USING (
      EXISTS (
        SELECT 1
        FROM public.anime_characters c
        JOIN public.media_items m ON m.id = c.anime_id
        WHERE c.id = character_quotes.character_id
          AND m.category = 'anime'
          AND m.is_published = true
      )
    );

  DROP POLICY IF EXISTS "Owner full access character quotes" ON public.character_quotes;
  EXECUTE format(
    'CREATE POLICY "Owner full access character quotes"
       ON public.character_quotes
       FOR ALL
       TO authenticated
       USING (auth.uid() = %L::uuid)
       WITH CHECK (auth.uid() = %L::uuid)',
    v_owner_uid,
    v_owner_uid
  );

  -- music-audio private storage policies:
  -- Keeping bucket public = false blocks raw /object/public URLs.
  -- Because Next.js calls storage.from('music-audio').createSignedUrl() using
  -- the publishable/anon client (never service_role), Supabase Storage checks
  -- SELECT on storage.objects when issuing signed URLs:
  --   * Published music tracks (is_published = true) pass SELECT for anon/authenticated
  --     so the server can mint short-lived signed playback URLs.
  --   * Unpublished/draft or unlinked tracks fail SELECT for visitors and can only
  --     be read or signed by the authenticated owner.
  DROP POLICY IF EXISTS "Read signed audio for published music or owner" ON storage.objects;
  EXECUTE format(
    'CREATE POLICY "Read signed audio for published music or owner"
       ON storage.objects
       FOR SELECT
       TO anon, authenticated
       USING (
         bucket_id = ''music-audio''
         AND (
           auth.uid() = %L::uuid
           OR EXISTS (
             SELECT 1
             FROM public.media_items m
             WHERE m.category = ''music''
               AND m.is_published = true
               AND m.audio_path = storage.objects.name
           )
         )
       )',
    v_owner_uid
  );

  DROP POLICY IF EXISTS "Owner upload music audio" ON storage.objects;
  EXECUTE format(
    'CREATE POLICY "Owner upload music audio"
       ON storage.objects
       FOR INSERT
       TO authenticated
       WITH CHECK (bucket_id = ''music-audio'' AND auth.uid() = %L::uuid)',
    v_owner_uid
  );

  DROP POLICY IF EXISTS "Owner update music audio" ON storage.objects;
  EXECUTE format(
    'CREATE POLICY "Owner update music audio"
       ON storage.objects
       FOR UPDATE
       TO authenticated
       USING (bucket_id = ''music-audio'' AND auth.uid() = %L::uuid)
       WITH CHECK (bucket_id = ''music-audio'' AND auth.uid() = %L::uuid)',
    v_owner_uid,
    v_owner_uid
  );

  DROP POLICY IF EXISTS "Owner delete music audio" ON storage.objects;
  EXECUTE format(
    'CREATE POLICY "Owner delete music audio"
       ON storage.objects
       FOR DELETE
       TO authenticated
       USING (bucket_id = ''music-audio'' AND auth.uid() = %L::uuid)',
    v_owner_uid
  );
END $$;

COMMIT;
