import { OWNER_CONFIG } from "@/config/owner";
import { isActiveCategory } from "@/lib/universeFormatters";
import {
  AnimeCharacter,
  CategoryMetadata,
  CharacterQuote,
  DiaryEntry,
  EntertainmentItem,
  MediaCategory,
  MediaStatus,
  OwnerInterest,
  OwnerProfile,
  RelatedAnimeSummary,
  WishlistPriority,
} from "@/types/universe";

export interface DbCharacterQuoteRow {
  id: string;
  character_id: string;
  quote_text: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface DbAnimeCharacterRow {
  id: string;
  anime_id: string;
  name: string;
  image_url: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  character_quotes?: DbCharacterQuoteRow[] | null;
}

export interface DbMediaItemRow {
  id: string;
  slug: string;
  category: MediaCategory;
  title: string;
  subtitle: string | null;
  cover_url: string;
  backdrop_url: string | null;
  release_year: number | null;
  status: MediaStatus | null;
  rating: number | null;
  is_favorite: boolean;
  is_featured: boolean;
  is_published: boolean;
  wishlist_priority: WishlistPriority | null;
  genres: string[] | null;
  tags: string[] | null;
  description: string | null;
  personal_review: string | null;
  review_date: string | null;
  completed_at: string | null;
  metadata: Record<string, unknown> | null;
  related_anime_id: string | null;
  audio_path: string | null;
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
  raw: Record<string, unknown> | null
): CategoryMetadata {
  const m = raw ?? {};

  switch (category) {
    case "gaming":
      return {
        kind: "gaming",
        platform: asOptionalString(m.platform),
        developer: asOptionalString(m.developer),
        hoursPlayed: asOptionalNumber(m.hoursPlayed ?? m.hours_played),
        completionType: asOptionalString(
          m.completionType ?? m.completion_type
        ),
      };
    case "anime":
      return {
        kind: "anime",
        studio: asOptionalString(m.studio),
        episodesWatched: asOptionalNumber(m.episodesWatched ?? m.episodes_watched),
        totalEpisodes: asOptionalNumber(m.totalEpisodes ?? m.total_episodes),
        seasons: asOptionalNumber(m.seasons),
        season: asOptionalString(m.season),
      };
    case "manga": {
      const fmt = asOptionalString(m.format);
      const format =
        fmt === "Light Novel" || fmt === "Book" || fmt === "Manga"
          ? fmt
          : undefined;
      return {
        kind: "manga",
        format,
        author: asOptionalString(m.author),
        chaptersOrPages: asOptionalString(
          m.chaptersOrPages ?? m.chapters_or_pages
        ),
      };
    }
    case "web-series":
    case "dramas":
      return {
        kind: category,
        origin: asOptionalString(m.origin),
        seasonsWatched: asOptionalNumber(m.seasonsWatched ?? m.seasons_watched),
        totalSeasons: asOptionalNumber(m.totalSeasons ?? m.total_seasons),
        episodesWatched: asOptionalNumber(
          m.episodesWatched ?? m.episodes_watched
        ),
        totalEpisodes: asOptionalNumber(m.totalEpisodes ?? m.total_episodes),
      };
    case "music": {
      const rt = asOptionalString(m.releaseType ?? m.release_type);
      const releaseType =
        rt === "OST" || rt === "Single" || rt === "EP" || rt === "Album"
          ? rt
          : undefined;
      return {
        kind: "music",
        artist: asOptionalString(m.artist),
        releaseType,
        favoriteTrack: asOptionalString(m.favoriteTrack ?? m.favorite_track),
      };
    }
    case "movies":
    case "manga-books":
    case "dramas-series":
      return {
        kind: category,
        ...m,
      };
  }
}

export function mapDbAnimeCharactersToDomain(
  rows: DbAnimeCharacterRow[],
  characterFocusById?: Record<string, string>
): AnimeCharacter[] {
  return [...rows]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((charRow) => {
      const quotes: CharacterQuote[] = [...(charRow.character_quotes ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((q) => ({
          id: q.id,
          characterId: q.character_id,
          quoteText: q.quote_text,
          sortOrder: q.sort_order,
        }));

      const rawPos = characterFocusById?.[charRow.id];

      return {
        id: charRow.id,
        animeId: charRow.anime_id,
        name: charRow.name,
        imageUrl: charRow.image_url ?? undefined,
        imagePosition:
          typeof rawPos === "string" && rawPos.trim() ? rawPos.trim() : undefined,
        sortOrder: charRow.sort_order,
        quotes,
      };
    });
}

export interface MapMediaItemOptions {
  characters?: AnimeCharacter[];
  relatedAnime?: RelatedAnimeSummary;
  audioUrl?: string;
  includePrivateAudioPath?: boolean;
}

export function mapDbMediaItemToDomain(
  row: DbMediaItemRow,
  options: MapMediaItemOptions = {}
): EntertainmentItem {
  const meta = row.metadata ?? {};
  const startDate = asOptionalString(meta.startDate ?? meta.start_date);
  const coverAccent = asString(
    meta.coverAccent ?? meta.cover_accent,
    "#8B5CF6"
  );
  const releaseYear =
    typeof row.release_year === "number" && Number.isFinite(row.release_year)
      ? row.release_year
      : undefined;

  const isAnime = row.category === "anime";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? undefined,
    category: row.category,
    status: row.status ?? undefined,
    description: isAnime ? undefined : (row.description ?? undefined),
    personalRating: row.rating !== null ? Number(row.rating) : 0,
    releaseYear,
    genres: Array.isArray(row.genres) ? row.genres : [],
    coverImage: row.cover_url,
    coverAccent,
    dateAdded: toDateOnly(row.created_at) ?? row.created_at,
    startDate: toDateOnly(startDate),
    completionDate: toDateOnly(row.completed_at),
    reviewDate: isAnime ? undefined : toDateOnly(row.review_date),
    personalReview: isAnime ? undefined : (row.personal_review ?? undefined),
    isFavorite: Boolean(row.is_favorite),
    isFeatured: Boolean(row.is_featured),
    isPublished: row.is_published ?? true,
    wishlistPriority: row.wishlist_priority ?? undefined,
    moodTags: Array.isArray(row.tags) ? row.tags : [],
    metadata: mapCategoryMetadata(row.category, meta),
    relatedAnimeId:
      row.category === "manga" ? (row.related_anime_id ?? undefined) : undefined,
    relatedAnime:
      row.category === "manga" ? options.relatedAnime : undefined,
    characters: isAnime ? (options.characters ?? []) : undefined,
    audioPath:
      options.includePrivateAudioPath && row.category === "music"
        ? (row.audio_path ?? undefined)
        : undefined,
    audioUrl: row.category === "music" ? options.audioUrl : undefined,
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

function normalizeInterestCategory(cat: string): MediaCategory | null {
  if (cat === "manga-books") return "manga";
  if (cat === "dramas-series") return "dramas";
  if (isActiveCategory(cat)) return cat;
  return null;
}

export function mapDbOwnerProfileToDomain(
  row: DbOwnerProfileRow
): OwnerProfile {
  const extras = row.social_links ?? {};
  const rawInterests = extras.interests;
  const interests: OwnerInterest[] = Array.isArray(rawInterests)
    ? (rawInterests as OwnerInterest[])
        .map((interest) => {
          const cat = normalizeInterestCategory(String(interest.category));
          return cat ? { ...interest, category: cat } : null;
        })
        .filter((item): item is OwnerInterest => item !== null)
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
