export type MediaCategory =
  | "gaming"
  | "anime"
  | "manga-books"
  | "movies"
  | "dramas-series"
  | "music";

export type MediaStatus =
  | "playing"
  | "watching"
  | "reading"
  | "listening"
  | "completed"
  | "on-hold"
  | "planned";

export type WishlistPriority = "Next Up" | "High" | "Medium";

export interface BaseCategoryMetadata {
  kind: MediaCategory;
}

export interface GamingMetadata extends BaseCategoryMetadata {
  kind: "gaming";
  platform: string;
  developer: string;
  hoursPlayed?: number;
  completionType?: string;
}

export interface AnimeMetadata extends BaseCategoryMetadata {
  kind: "anime";
  studio: string;
  episodesWatched: number;
  totalEpisodes: number;
  seasons?: number;
  season?: string;
}

export interface MangaBooksMetadata extends BaseCategoryMetadata {
  kind: "manga-books";
  format: "Manga" | "Light Novel" | "Book";
  author: string;
  chaptersOrPages?: string;
}

export interface MoviesMetadata extends BaseCategoryMetadata {
  kind: "movies";
  director: string;
  runtimeMinutes: number;
  releaseYear: number;
}

export interface DramasSeriesMetadata extends BaseCategoryMetadata {
  kind: "dramas-series";
  origin: string;
  seasonsWatched: number;
  totalSeasons: number;
  episodesWatched?: number;
  totalEpisodes?: number;
}

export interface MusicMetadata extends BaseCategoryMetadata {
  kind: "music";
  artist: string;
  releaseType: "Album" | "OST" | "Single" | "EP";
  favoriteTrack?: string;
}

export type CategoryMetadata =
  | GamingMetadata
  | AnimeMetadata
  | MangaBooksMetadata
  | MoviesMetadata
  | DramasSeriesMetadata
  | MusicMetadata;

export interface EntertainmentItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: MediaCategory;
  status: MediaStatus;
  description: string;
  personalRating: number; // 0 - 10 scale (0 for unrated planned items)
  releaseYear: number;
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
  /** Clearly separates Phase 1/2 sample data from future Supabase owner entries */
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
  category: MediaCategory;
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
