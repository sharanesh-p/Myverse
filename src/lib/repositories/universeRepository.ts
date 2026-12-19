import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { OWNER_CONFIG } from "@/config/owner";
import {
  SAMPLE_DIARY_ENTRIES,
  SAMPLE_ENTERTAINMENT_ITEMS,
  SAMPLE_FAVORITE_COLLECTIONS,
} from "@/data/sample/sampleUniverse";
import {
  ACTIVE_CATEGORIES,
  computeCategoryBreakdown,
  computeStatusBreakdown,
  computeUniverseStats,
  deriveFavoriteCollections,
  filterItemsByQuery,
  isActiveCategory,
} from "@/lib/universeFormatters";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import {
  DbAnimeCharacterRow,
  DbDiaryEntryRow,
  DbMediaItemRow,
  DbOwnerProfileRow,
  mapDbAnimeCharactersToDomain,
  mapDbDiaryEntryToDomain,
  mapDbOwnerProfileToDomain,
} from "@/lib/supabase/mappers";
import { hydrateMediaItems } from "@/lib/repositories/mediaHydration";
import {
  ActiveMediaCategory,
  CategoryStatSummary,
  CharacterUniverseEntry,
  DiaryEntry,
  EntertainmentItem,
  FavoriteCollectionPreview,
  MediaCategory,
  OwnerProfile,
  RelatedAnimeSummary,
  StatusStatSummary,
  UniverseStats,
} from "@/types/universe";

export type DataSourceMode = "supabase" | "sample" | "error";

export interface RepositoryResult<T> {
  data: T;
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}

function getSampleItems(): EntertainmentItem[] {
  return SAMPLE_ENTERTAINMENT_ITEMS.filter(
    (item) => item.isPublished && isActiveCategory(item.category)
  );
}

/**
 * Fetches all published entertainment items across the 6 active categories.
 * Legacy/archived categories (movies, manga-books, dramas-series) and drafts are excluded.
 */
export const fetchAllItems = cache(
  async (): Promise<RepositoryResult<EntertainmentItem[]>> => {
    if (!isSupabaseConfigured()) {
      return {
        data: getSampleItems(),
        source: "sample",
        hasSampleRows: true,
      };
    }

    await connection();

    try {
      const supabase = createPublicSupabaseClient();
      const { data, error } = await supabase
        .from("media_items")
        .select("*")
        .eq("is_published", true)
        .in("category", ACTIVE_CATEGORIES)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("[MyVerse] Supabase fetchAllItems error:", error.message);
        return {
          data: [],
          source: "error",
          hasSampleRows: false,
          error: "Unable to connect to MyVerse database.",
        };
      }

      const items = await hydrateMediaItems(
        supabase,
        (data ?? []) as DbMediaItemRow[],
        { includePrivate: false }
      );

      return {
        data: items,
        source: "supabase",
        hasSampleRows: items.some((item) => item.isSampleData),
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error("[MyVerse] Unexpected fetchAllItems failure:", err);
      return {
        data: [],
        source: "error",
        hasSampleRows: false,
        error: "Unable to connect to MyVerse database.",
      };
    }
  }
);

export const fetchItemsByCategory = cache(
  async (
    category: ActiveMediaCategory
  ): Promise<RepositoryResult<EntertainmentItem[]>> => {
    if (!isSupabaseConfigured()) {
      const items = getSampleItems().filter(
        (item) => item.category === category
      );
      return {
        data: items,
        source: "sample",
        hasSampleRows: items.some((i) => i.isSampleData),
      };
    }

    await connection();

    try {
      const supabase = createPublicSupabaseClient();
      const { data, error } = await supabase
        .from("media_items")
        .select("*")
        .eq("category", category)
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(
          `[MyVerse] Supabase fetchItemsByCategory(${category}) error:`,
          error.message
        );
        return {
          data: [],
          source: "error",
          hasSampleRows: false,
          error: "Unable to connect to MyVerse database.",
        };
      }

      const items = await hydrateMediaItems(
        supabase,
        (data ?? []) as DbMediaItemRow[],
        { includePrivate: false }
      );

      return {
        data: items,
        source: "supabase",
        hasSampleRows: items.some((item) => item.isSampleData),
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error(
        `[MyVerse] Unexpected fetchItemsByCategory(${category}) failure:`,
        err
      );
      return {
        data: [],
        source: "error",
        hasSampleRows: false,
        error: "Unable to connect to MyVerse database.",
      };
    }
  }
);

export const fetchItemBySlug = cache(
  async (slug: string): Promise<RepositoryResult<EntertainmentItem | null>> => {
    if (!isSupabaseConfigured()) {
      const found = getSampleItems().find((item) => item.slug === slug) ?? null;
      return {
        data: found,
        source: "sample",
        hasSampleRows: Boolean(found?.isSampleData),
      };
    }

    await connection();

    try {
      const supabase = createPublicSupabaseClient();
      const { data, error } = await supabase
        .from("media_items")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .in("category", ACTIVE_CATEGORIES)
        .maybeSingle();

      if (error) {
        console.error(
          `[MyVerse] Supabase fetchItemBySlug(${slug}) error:`,
          error.message
        );
        return {
          data: null,
          source: "error",
          hasSampleRows: false,
          error: "Unable to connect to MyVerse database.",
        };
      }

      if (!data) {
        return {
          data: null,
          source: "supabase",
          hasSampleRows: false,
        };
      }

      const [mapped] = await hydrateMediaItems(
        supabase,
        [data as DbMediaItemRow],
        { includePrivate: false }
      );

      return {
        data: mapped ?? null,
        source: "supabase",
        hasSampleRows: Boolean(mapped?.isSampleData),
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error(`[MyVerse] Unexpected fetchItemBySlug(${slug}) failure:`, err);
      return {
        data: null,
        source: "error",
        hasSampleRows: false,
        error: "Unable to connect to MyVerse database.",
      };
    }
  }
);

export async function fetchRelatedItems(
  item: EntertainmentItem,
  limit = 3
): Promise<EntertainmentItem[]> {
  if (!isActiveCategory(item.category)) return [];
  const result = await fetchItemsByCategory(item.category);
  if (result.source === "error") return [];
  return result.data
    .filter((candidate) => candidate.id !== item.id)
    .slice(0, limit);
}

export interface CharacterUniverseBundle {
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
  entries: CharacterUniverseEntry[];
  animeOptions: RelatedAnimeSummary[];
  totalQuotes: number;
}

/**
 * Global Character Universe: aggregates every favourite anime character
 * from `anime_characters` (plus `character_quotes`) across all published anime
 * entries regardless of watch status.
 */
export const fetchCharacterUniverse = cache(
  async (): Promise<CharacterUniverseBundle> => {
    if (!isSupabaseConfigured()) {
      const animeItems = getSampleItems().filter(
        (item) => item.category === "anime"
      );
      const entries: CharacterUniverseEntry[] = [];
      const animeMap = new Map<string, RelatedAnimeSummary>();

      for (const anime of animeItems) {
        const summary: RelatedAnimeSummary = {
          id: anime.id,
          slug: anime.slug,
          title: anime.title,
          coverImage: anime.coverImage,
        };
        for (const character of anime.characters ?? []) {
          animeMap.set(anime.id, summary);
          entries.push({ character, anime: summary });
        }
      }

      const totalQuotes = entries.reduce(
        (sum, entry) => sum + entry.character.quotes.length,
        0
      );

      return {
        source: "sample",
        hasSampleRows: true,
        entries,
        animeOptions: Array.from(animeMap.values()).sort((a, b) =>
          a.title.localeCompare(b.title)
        ),
        totalQuotes,
      };
    }

    await connection();

    try {
      const supabase = createPublicSupabaseClient();
      const { data, error } = await supabase
        .from("anime_characters")
        .select(
          "id, anime_id, name, image_url, sort_order, created_at, updated_at, character_quotes(id, character_id, quote_text, sort_order), media_items!inner(id, slug, title, cover_url, is_published, category, is_sample_data, metadata)"
        )
        .eq("media_items.category", "anime")
        .eq("media_items.is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) {
        console.error(
          "[MyVerse] Supabase fetchCharacterUniverse error:",
          error.message
        );
        return {
          source: "error",
          hasSampleRows: false,
          error: "Unable to load Character Universe from MyVerse database.",
          entries: [],
          animeOptions: [],
          totalQuotes: 0,
        };
      }

      type JoinedMediaItem = {
        id: string;
        slug: string;
        title: string;
        cover_url: string;
        is_published: boolean;
        category: string;
        is_sample_data: boolean;
        metadata?: Record<string, unknown> | null;
      };

      type JoinedCharRow = DbAnimeCharacterRow & {
        media_items: JoinedMediaItem | JoinedMediaItem[];
      };

      const rows = (data ?? []) as unknown as JoinedCharRow[];
      const animeByCharId = new Map<string, RelatedAnimeSummary>();
      const animeOptionsMap = new Map<string, RelatedAnimeSummary>();
      const focusByCharId: Record<string, string> = {};
      let hasSampleRows = false;

      for (const row of rows) {
        const animeRow = Array.isArray(row.media_items)
          ? row.media_items[0]
          : row.media_items;
        if (!animeRow) continue;

        if (animeRow.is_sample_data) {
          hasSampleRows = true;
        }
        const summary: RelatedAnimeSummary = {
          id: animeRow.id,
          slug: animeRow.slug,
          title: animeRow.title,
          coverImage: animeRow.cover_url,
        };
        animeByCharId.set(row.id, summary);
        animeOptionsMap.set(summary.id, summary);

        const focusMap = animeRow.metadata?.characterFocus;
        if (focusMap && typeof focusMap === "object") {
          const pos = (focusMap as Record<string, unknown>)[row.id];
          if (typeof pos === "string" && pos.trim()) {
            focusByCharId[row.id] = pos.trim();
          }
        }
      }

      const mappedCharacters = mapDbAnimeCharactersToDomain(rows, focusByCharId);

      const entries: CharacterUniverseEntry[] = mappedCharacters
        .map((character) => {
          const anime = animeByCharId.get(character.id);
          return anime ? { character, anime } : null;
        })
        .filter((e): e is CharacterUniverseEntry => e !== null);

      const totalQuotes = entries.reduce(
        (sum, entry) => sum + entry.character.quotes.length,
        0
      );

      return {
        source: "supabase",
        hasSampleRows,
        entries,
        animeOptions: Array.from(animeOptionsMap.values()).sort((a, b) =>
          a.title.localeCompare(b.title)
        ),
        totalQuotes,
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error("[MyVerse] Unexpected fetchCharacterUniverse failure:", err);
      return {
        source: "error",
        hasSampleRows: false,
        error: "Unable to load Character Universe from MyVerse database.",
        entries: [],
        animeOptions: [],
        totalQuotes: 0,
      };
    }
  }
);

export const fetchAllDiaryEntries = cache(
  async (): Promise<RepositoryResult<DiaryEntry[]>> => {
    if (!isSupabaseConfigured()) {
      const entries = [...SAMPLE_DIARY_ENTRIES].sort((a, b) =>
        b.date.localeCompare(a.date)
      );
      return {
        data: entries,
        source: "sample",
        hasSampleRows: true,
      };
    }

    await connection();

    try {
      const supabase = createPublicSupabaseClient();
      const { data, error } = await supabase
        .from("diary_entries")
        .select("*, media_items(category)")
        .order("entry_date", { ascending: false });

      if (error) {
        console.error(
          "[MyVerse] Supabase fetchAllDiaryEntries error:",
          error.message
        );
        return {
          data: [],
          source: "error",
          hasSampleRows: false,
          error: "Unable to connect to MyVerse database.",
        };
      }

      type DiaryJoinRow = DbDiaryEntryRow & {
        media_items?: { category: MediaCategory } | null;
      };

      const entries = ((data ?? []) as DiaryJoinRow[]).map((row) =>
        mapDbDiaryEntryToDomain(row, row.media_items?.category)
      );

      return {
        data: entries,
        source: "supabase",
        hasSampleRows: entries.some((e) => e.isSampleData),
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error("[MyVerse] Unexpected fetchAllDiaryEntries failure:", err);
      return {
        data: [],
        source: "error",
        hasSampleRows: false,
        error: "Unable to connect to MyVerse database.",
      };
    }
  }
);

export const fetchOwnerProfile = cache(
  async (): Promise<RepositoryResult<OwnerProfile>> => {
    if (!isSupabaseConfigured()) {
      return {
        data: OWNER_CONFIG,
        source: "sample",
        hasSampleRows: OWNER_CONFIG.isPlaceholder,
      };
    }

    await connection();

    try {
      const supabase = createPublicSupabaseClient();
      const { data, error } = await supabase
        .from("owner_profile")
        .select("*")
        .eq("id", "primary")
        .maybeSingle();

      if (error) {
        console.error(
          "[MyVerse] Supabase fetchOwnerProfile error:",
          error.message
        );
        return {
          data: OWNER_CONFIG,
          source: "error",
          hasSampleRows: OWNER_CONFIG.isPlaceholder,
          error: "Unable to load owner profile from database.",
        };
      }

      if (!data) {
        return {
          data: OWNER_CONFIG,
          source: "supabase",
          hasSampleRows: OWNER_CONFIG.isPlaceholder,
        };
      }

      const mapped = mapDbOwnerProfileToDomain(data as DbOwnerProfileRow);
      return {
        data: mapped,
        source: "supabase",
        hasSampleRows: mapped.isPlaceholder,
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error("[MyVerse] Unexpected fetchOwnerProfile failure:", err);
      return {
        data: OWNER_CONFIG,
        source: "error",
        hasSampleRows: OWNER_CONFIG.isPlaceholder,
        error: "Unable to load owner profile from database.",
      };
    }
  }
);

export interface HomeDataBundle {
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
  owner: OwnerProfile;
  allItems: EntertainmentItem[];
  stats: UniverseStats;
  playing: EntertainmentItem[];
  watching: EntertainmentItem[];
  featured: EntertainmentItem[];
  recentlyAdded: EntertainmentItem[];
  collections: FavoriteCollectionPreview[];
  diaryEntries: DiaryEntry[];
}

export async function fetchHomeBundle(): Promise<HomeDataBundle> {
  const [itemsRes, diaryRes, ownerRes] = await Promise.all([
    fetchAllItems(),
    fetchAllDiaryEntries(),
    fetchOwnerProfile(),
  ]);

  const items = itemsRes.data;
  const diary = diaryRes.data;

  const source: DataSourceMode =
    itemsRes.source === "error" || diaryRes.source === "error"
      ? "error"
      : itemsRes.source;

  const hasSampleRows =
    source === "sample" || itemsRes.hasSampleRows || diaryRes.hasSampleRows;

  const playing = items.filter(
    (item) => item.category === "gaming" && item.status === "playing"
  );
  const watching = items.filter(
    (item) =>
      (item.category === "anime" ||
        item.category === "web-series" ||
        item.category === "dramas") &&
      item.status === "watching"
  );
  const featured = items.filter((item) => item.isFeatured);
  const recentlyAdded = [...items]
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    .slice(0, 4);

  const collections =
    source === "sample"
      ? SAMPLE_FAVORITE_COLLECTIONS
      : deriveFavoriteCollections(items, hasSampleRows);

  return {
    source,
    hasSampleRows,
    error: itemsRes.error ?? diaryRes.error,
    owner: ownerRes.data,
    allItems: items,
    stats: computeUniverseStats(items, diary.length, hasSampleRows),
    playing,
    watching,
    featured,
    recentlyAdded,
    collections,
    diaryEntries: diary.slice(0, 3),
  };
}

export async function fetchWishlistItems(): Promise<
  RepositoryResult<EntertainmentItem[]>
> {
  const res = await fetchAllItems();
  return {
    ...res,
    data: [...res.data]
      .filter((item) => item.status === "planned")
      .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)),
  };
}

export async function fetchTimelineItems(): Promise<
  RepositoryResult<EntertainmentItem[]>
> {
  const res = await fetchAllItems();
  return {
    ...res,
    data: [...res.data]
      .filter((item) => item.status !== "planned")
      .sort((a, b) => {
        const dateA = a.completionDate ?? a.startDate ?? a.dateAdded;
        const dateB = b.completionDate ?? b.startDate ?? b.dateAdded;
        return dateB.localeCompare(dateA);
      }),
  };
}

export interface StatisticsBundle {
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
  stats: UniverseStats;
  categories: CategoryStatSummary[];
  statuses: StatusStatSummary[];
}

export async function fetchStatisticsBundle(): Promise<StatisticsBundle> {
  const [itemsRes, diaryRes] = await Promise.all([
    fetchAllItems(),
    fetchAllDiaryEntries(),
  ]);

  const source: DataSourceMode =
    itemsRes.source === "error" || diaryRes.source === "error"
      ? "error"
      : itemsRes.source;

  const hasSampleRows =
    source === "sample" || itemsRes.hasSampleRows || diaryRes.hasSampleRows;

  return {
    source,
    hasSampleRows,
    error: itemsRes.error ?? diaryRes.error,
    stats: computeUniverseStats(
      itemsRes.data,
      diaryRes.data.length,
      hasSampleRows
    ),
    categories: computeCategoryBreakdown(itemsRes.data),
    statuses: computeStatusBreakdown(itemsRes.data),
  };
}

export async function searchUniverseItems(query: string): Promise<{
  items: EntertainmentItem[];
  featured: EntertainmentItem[];
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}> {
  const res = await fetchAllItems();
  const featured = res.data.filter((item) => item.isFeatured);
  const items = query.trim() ? filterItemsByQuery(res.data, query) : featured;

  return {
    items,
    featured,
    source: res.source,
    hasSampleRows: res.hasSampleRows,
    error: res.error,
  };
}

/**
 * Safe helper for `generateStaticParams` on `/item/[slug]`.
 * Never throws or fails builds when Supabase env vars are missing or DB is empty.
 */
export async function fetchStaticItemSlugs(): Promise<{ slug: string }[]> {
  if (!isSupabaseConfigured()) {
    return getSampleItems().map((item) => ({ slug: item.slug }));
  }

  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from("media_items")
      .select("slug")
      .eq("is_published", true)
      .in("category", ACTIVE_CATEGORIES)
      .limit(100);

    if (error || !data) {
      return [];
    }

    return data
      .filter((row): row is { slug: string } => typeof row.slug === "string")
      .map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}
