import { OWNER_CONFIG } from "@/config/owner";
import {
  CategoryMetadata,
  DiaryEntry,
  EntertainmentItem,
  MediaCategory,
  MediaStatus,
  OwnerInterest,
  OwnerProfile,
  WishlistPriority,
} from "@/types/universe";

export interface DbMediaItemRow {
  id: string;
  slug: string;
  category: MediaCategory;
  title: string;
  subtitle: string | null;
  cover_url: string;
  backdrop_url: string | null;
  release_year: number;
  status: MediaStatus;
  rating: number | null;
  is_favorite: boolean;
  is_featured: boolean;
  is_published: boolean;
  wishlist_priority: WishlistPriority | null;
  genres: string[] | null;
  tags: string[] | null;
  description: string;
  personal_review: string | null;
  review_date: string | null;
  completed_at: string | null;
  metadata: Record<string, unknown> | null;
  is_sample_data: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbDiaryEntryRow {
  id: string;
  title: string;
  entry_date: string;
  description: string;
  reflection: string | null;
  image_url: string | null;
  related_item_id: string | null;
  mood: string;
  is_sample_data: boolean;
  created_at: string;
  updated_at: string;
  related_category?: MediaCategory | null;
}

export interface DbOwnerProfileRow {
  id: string;
  display_name: string;
  tagline: string;
  bio: string;
  avatar_url: string | null;
  social_links: Record<string, unknown> | null;
  is_placeholder: boolean;
  updated_at: string;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value
    : undefined;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asOptionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function toDateOnly(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined;
  return iso.slice(0, 10);
}

function mapCategoryMetadata(
  category: MediaCategory,
  releaseYear: number,
  raw: Record<string, unknown> | null
): CategoryMetadata {
  const m = raw ?? {};

  switch (category) {
    case "gaming":
      return {
        kind: "gaming",
        platform: asString(m.platform, "PC"),
        developer: asString(m.developer, "Unknown Studio"),
        hoursPlayed: asOptionalNumber(m.hoursPlayed ?? m.hours_played),
        completionType: asOptionalString(
          m.completionType ?? m.completion_type
        ),
      };
    case "anime":
      return {
        kind: "anime",
        studio: asString(m.studio, "Unknown Studio"),
        episodesWatched: asNumber(m.episodesWatched ?? m.episodes_watched, 0),
        totalEpisodes: asNumber(m.totalEpisodes ?? m.total_episodes, 12),
        seasons: asOptionalNumber(m.seasons),
        season: asOptionalString(m.season),
      };
    case "manga-books": {
      const fmt = asString(m.format, "Manga");
      const format =
        fmt === "Light Novel" || fmt === "Book" ? fmt : ("Manga" as const);
      return {
        kind: "manga-books",
        format,
        author: asString(m.author, "Unknown Author"),
        chaptersOrPages: asOptionalString(
          m.chaptersOrPages ?? m.chapters_or_pages
        ),
      };
    }
    case "movies":
      return {
        kind: "movies",
        director: asString(m.director, "Unknown Director"),
        runtimeMinutes: asNumber(m.runtimeMinutes ?? m.runtime_minutes, 120),
        releaseYear: asNumber(m.releaseYear ?? m.release_year, releaseYear),
      };
    case "dramas-series":
      return {
        kind: "dramas-series",
        origin: asString(m.origin, "International"),
        seasonsWatched: asNumber(m.seasonsWatched ?? m.seasons_watched, 1),
        totalSeasons: asNumber(m.totalSeasons ?? m.total_seasons, 1),
        episodesWatched: asOptionalNumber(
          m.episodesWatched ?? m.episodes_watched
        ),
        totalEpisodes: asOptionalNumber(m.totalEpisodes ?? m.total_episodes),
      };
    case "music": {
      const rt = asString(m.releaseType ?? m.release_type, "Album");
      const releaseType =
        rt === "OST" || rt === "Single" || rt === "EP"
          ? rt
          : ("Album" as const);
      return {
        kind: "music",
        artist: asString(m.artist, "Unknown Artist"),
        releaseType,
        favoriteTrack: asOptionalString(m.favoriteTrack ?? m.favorite_track),
      };
    }
  }
}

export function mapDbMediaItemToDomain(row: DbMediaItemRow): EntertainmentItem {
  const meta = row.metadata ?? {};
  const startDate = asOptionalString(meta.startDate ?? meta.start_date);
  const coverAccent = asString(
    meta.coverAccent ?? meta.cover_accent,
    "#8B5CF6"
  );

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? undefined,
    category: row.category,
    status: row.status,
    description: row.description,
    personalRating: row.rating !== null ? Number(row.rating) : 0,
    releaseYear: row.release_year,
    genres: Array.isArray(row.genres) ? row.genres : [],
    coverImage: row.cover_url,
    coverAccent,
    dateAdded: toDateOnly(row.created_at) ?? row.created_at,
    startDate: toDateOnly(startDate),
    completionDate: toDateOnly(row.completed_at),
    reviewDate: toDateOnly(row.review_date),
    personalReview: row.personal_review ?? undefined,
    isFavorite: Boolean(row.is_favorite),
    isFeatured: Boolean(row.is_featured),
    isPublished: row.is_published ?? true,
    wishlistPriority: row.wishlist_priority ?? undefined,
    moodTags: Array.isArray(row.tags) ? row.tags : [],
    metadata: mapCategoryMetadata(row.category, row.release_year, meta),
    isSampleData: Boolean(row.is_sample_data),
  };
}

export function mapDbDiaryEntryToDomain(
  row: DbDiaryEntryRow,
  relatedCategory?: MediaCategory
): DiaryEntry {
  return {
    id: row.id,
    title: row.title,
    date: toDateOnly(row.entry_date) ?? row.entry_date,
    mood: row.mood,
    excerpt: row.description,
    reflection: row.reflection ?? undefined,
    imageUrl: row.image_url ?? undefined,
    relatedItemId: row.related_item_id ?? undefined,
    relatedCategory: relatedCategory ?? row.related_category ?? undefined,
    isSampleData: Boolean(row.is_sample_data),
  };
}

export function mapDbOwnerProfileToDomain(
  row: DbOwnerProfileRow
): OwnerProfile {
  const extras = row.social_links ?? {};
  const rawInterests = extras.interests;
  const interests: OwnerInterest[] = Array.isArray(rawInterests)
    ? (rawInterests as OwnerInterest[])
    : OWNER_CONFIG.interests;

  return {
    name: row.display_name || OWNER_CONFIG.name,
    handle: asString(extras.handle, OWNER_CONFIG.handle),
    headline: row.tagline || OWNER_CONFIG.headline,
    bio: row.bio || OWNER_CONFIG.bio,
    avatarUrl: row.avatar_url || OWNER_CONFIG.avatarUrl,
    locationLabel: asString(extras.locationLabel, OWNER_CONFIG.locationLabel),
    favoriteQuote: asString(extras.favoriteQuote, OWNER_CONFIG.favoriteQuote),
    interests,
    isPlaceholder: Boolean(row.is_placeholder),
  };
}
