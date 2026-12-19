export type ActiveMediaCategory =
  | "gaming"
  | "anime"
  | "manga"
  | "web-series"
  | "dramas"
  | "music";

export type LegacyMediaCategory = "movies" | "manga-books" | "dramas-series";

export type MediaCategory = ActiveMediaCategory | LegacyMediaCategory;

export type MediaStatus =
  | "playing"
  | "watching"
  | "reading"
  | "listening"
  | "completed"
  | "on-hold"
  | "planned";

export type WishlistPriority = "Next Up" | "High" | "Medium";

export interface CharacterQuote {
  id: string;
  characterId: string;
  quoteText: string;
  sortOrder: number;
}

export interface AnimeCharacter {
  id: string;
  animeId: string;
  name: string;
  imageUrl?: string;
  /** CSS object-position (e.g. "50% 18%") prioritizing character faces */
  imagePosition?: string;
  sortOrder: number;
  quotes: CharacterQuote[];
}

export interface RelatedAnimeSummary {
  id: string;
  slug: string;
  title: string;
  coverImage: string;
}

export interface CharacterUniverseEntry {
  character: AnimeCharacter;
  anime: RelatedAnimeSummary;
}

export interface BaseCategoryMetadata {
  kind: MediaCategory;
}

export interface GamingMetadata extends BaseCategoryMetadata {
  kind: "gaming";
  platform?: string;
  developer?: string;
  hoursPlayed?: number;
  completionType?: string;
}

export interface AnimeMetadata extends BaseCategoryMetadata {
  kind: "anime";
  studio?: string;
  episodesWatched?: number;
  totalEpisodes?: number;
  seasons?: number;
  season?: string;
}

export interface MangaMetadata extends BaseCategoryMetadata {
  kind: "manga";
  format?: "Manga" | "Light Novel" | "Book";
  author?: string;
  chaptersOrPages?: string;
}

export interface MoviesMetadata extends BaseCategoryMetadata {
  kind: "movies";
  director?: string;
  runtimeMinutes?: number;
  releaseYear?: number;
}

export interface WebSeriesMetadata extends BaseCategoryMetadata {
  kind: "web-series";
  origin?: string;
  seasonsWatched?: number;
  totalSeasons?: number;
  episodesWatched?: number;
  totalEpisodes?: number;
}

export interface DramasMetadata extends BaseCategoryMetadata {
  kind: "dramas";
  origin?: string;
  seasonsWatched?: number;
  totalSeasons?: number;
  episodesWatched?: number;
  totalEpisodes?: number;
}

export interface MusicMetadata extends BaseCategoryMetadata {
  kind: "music";
  artist?: string;
  releaseType?: "Album" | "OST" | "Single" | "EP";
  favoriteTrack?: string;
}

export interface LegacyCategoryMetadata extends BaseCategoryMetadata {
  kind: LegacyMediaCategory;
  [key: string]: unknown;
}

export type CategoryMetadata =
  | GamingMetadata
  | AnimeMetadata
  | MangaMetadata
  | MoviesMetadata
  | WebSeriesMetadata
  | DramasMetadata
  | MusicMetadata
  | LegacyCategoryMetadata;

export interface EntertainmentItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: MediaCategory;
  status?: MediaStatus;
  description?: string;
  personalRating: number; // 0 - 10 scale (0 for unrated entries)
  releaseYear?: number;
  genres: string[];
  coverImage: string;
  coverAccent: string;
  dateAdded: string;
  startDate?: string;
  completionDate?: string;
  reviewDate?: string;
  personalReview?: string;
  isFavorite: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  wishlistPriority?: WishlistPriority;
  moodTags: string[];
  metadata: CategoryMetadata;
  /** Manga -> Anime relationship */
  relatedAnimeId?: string;
  relatedAnime?: RelatedAnimeSummary;
  /** Anime favourite characters and their quotes */
  characters?: AnimeCharacter[];
  /** Private music-audio storage object path (admin-only, stripped from public reads) */
  audioPath?: string;
  /** Ephemeral signed URL generated server-side for playback */
  audioUrl?: string;
  /** Clearly separates sample seed/preview data from owner entries */
  isSampleData: boolean;
}

export interface DiaryEntry {
  id: string;
  title: string;
  date: string;
  mood: string;
  excerpt: string;
  reflection?: string;
  imageUrl?: string;
  relatedItemId?: string;
  relatedCategory?: MediaCategory;
  isSampleData: boolean;
}

export interface FavoriteCollectionPreview {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  href: string;
  itemCount: number;
  accentGradient: string;
  highlightTitles: string[];
  isSampleData: boolean;
}

export interface OwnerInterest {
  id: string;
  label: string;
  category: MediaCategory;
  note: string;
}

export interface OwnerProfile {
  name: string;
  handle: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  locationLabel: string;
  favoriteQuote: string;
  interests: OwnerInterest[];
  /** Marks whether profile fields are currently placeholder values */
  isPlaceholder: boolean;
}

export interface UniverseStats {
  totalEntries: number;
  completedCount: number;
  currentlyActiveCount: number;
  plannedCount: number;
  favoritesCount: number;
  diaryEntriesCount: number;
  averageRating: number;
  isSampleData: boolean;
}

export interface CategoryStatSummary {
  category: ActiveMediaCategory;
  label: string;
  total: number;
  completed: number;
  active: number;
  planned: number;
  favorites: number;
  averageRating: number;
}

export interface StatusStatSummary {
  status: MediaStatus;
  label: string;
  count: number;
}
