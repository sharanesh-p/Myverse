import {
  MediaCategory,
  MediaStatus,
  OwnerInterest,
  WishlistPriority,
} from "@/types/universe";

const VALID_CATEGORIES: MediaCategory[] = [
  "gaming",
  "anime",
  "manga-books",
  "movies",
  "dramas-series",
  "music",
];

const VALID_STATUSES: MediaStatus[] = [
  "playing",
  "watching",
  "reading",
  "listening",
  "completed",
  "on-hold",
  "planned",
];

const VALID_PRIORITIES: WishlistPriority[] = ["Next Up", "High", "Medium"];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function reqString(value: unknown, label: string, maxLen = 400): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`${label} is required.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLen) {
    throw new ValidationError(`${label} must be ${maxLen} characters or less.`);
  }
  return trimmed;
}

function optString(value: unknown, maxLen = 4000): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLen) {
    throw new ValidationError(`Field exceeds maximum length of ${maxLen}.`);
  }
  return trimmed;
}

function optDate(value: unknown, label: string): string | null {
  const s = optString(value, 20);
  if (!s) return null;
  if (!DATE_REGEX.test(s)) {
    throw new ValidationError(`${label} must be formatted as YYYY-MM-DD.`);
  }
  return s;
}

function sanitizeImageUrl(value: unknown, label: string): string {
  const url = reqString(value, label, 800);
  if (url.startsWith("/images/")) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      throw new ValidationError(`${label} must use https:// or a local /images/ path.`);
    }
    return url;
  } catch {
    throw new ValidationError(`${label} must be a valid URL or /images/ path.`);
  }
}

function parseStringList(value: unknown, maxItems = 12): string[] {
  if (Array.isArray(value)) {
    return value
      .map((v) => (typeof v === "string" ? v.trim() : ""))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export interface MediaItemMutationPayload {
  slug: string;
  category: MediaCategory;
  title: string;
  subtitle: string | null;
  cover_url: string;
  release_year: number;
  status: MediaStatus;
  rating: number | null;
  is_favorite: boolean;
  is_featured: boolean;
  is_published: boolean;
  wishlist_priority: WishlistPriority | null;
  genres: string[];
  tags: string[];
  description: string;
  personal_review: string | null;
  review_date: string | null;
  completed_at: string | null;
  metadata: Record<string, unknown>;
}

export function validateMediaItemInput(
  raw: Record<string, unknown>
): MediaItemMutationPayload {
  const title = reqString(raw.title, "Title", 160);
  const rawSlug = optString(raw.slug, 120) ?? slugifyTitle(title);
  if (!SLUG_REGEX.test(rawSlug)) {
    throw new ValidationError(
      "Slug may contain only lowercase letters, numbers, and hyphens."
    );
  }

  const category = raw.category as MediaCategory;
  if (!VALID_CATEGORIES.includes(category)) {
    throw new ValidationError("Invalid media category.");
  }

  const status = raw.status as MediaStatus;
  if (!VALID_STATUSES.includes(status)) {
    throw new ValidationError("Invalid media status.");
  }

  const releaseYear = Number(raw.releaseYear);
  if (
    !Number.isInteger(releaseYear) ||
    releaseYear < 1900 ||
    releaseYear > 2100
  ) {
    throw new ValidationError("Release year must be between 1900 and 2100.");
  }

  let rating: number | null = null;
  if (
    raw.personalRating !== undefined &&
    raw.personalRating !== null &&
    String(raw.personalRating).trim() !== ""
  ) {
    const parsedRating = Number(raw.personalRating);
    if (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 10) {
      throw new ValidationError("Personal rating must be between 0 and 10.");
    }
    rating = parsedRating === 0 && status === "planned"
      ? null
      : Number(parsedRating.toFixed(1));
  }

  let wishlistPriority: WishlistPriority | null = null;
  if (raw.wishlistPriority && String(raw.wishlistPriority).trim() !== "") {
    const p = String(raw.wishlistPriority).trim() as WishlistPriority;
    if (!VALID_PRIORITIES.includes(p)) {
      throw new ValidationError("Invalid wishlist priority.");
    }
    wishlistPriority = p;
  }

  const description = reqString(raw.description, "Description", 2500);
  const coverUrl = sanitizeImageUrl(raw.coverImage, "Cover image");
  const subtitle = optString(raw.subtitle, 200);
  const personalReview = optString(raw.personalReview, 5000);
  const reviewDate = optDate(raw.reviewDate, "Review date");
  const completionDate = optDate(raw.completionDate, "Completion date");
  const startDate = optDate(raw.startDate, "Start date");
  const genres = parseStringList(raw.genres, 10);
  const tags = parseStringList(raw.moodTags, 10);

  const metaIn =
    raw.metadata && typeof raw.metadata === "object"
      ? (raw.metadata as Record<string, unknown>)
      : {};

  const coverAccent = optString(raw.coverAccent, 24) ?? "#8B5CF6";
  const metadata: Record<string, unknown> = {
    coverAccent,
    ...(startDate ? { startDate } : {}),
  };

  switch (category) {
    case "gaming":
      metadata.platform = reqString(metaIn.platform, "Platform", 120);
      metadata.developer = reqString(metaIn.developer, "Developer", 120);
      if (metaIn.hoursPlayed !== undefined && String(metaIn.hoursPlayed) !== "") {
        const hrs = Number(metaIn.hoursPlayed);
        if (!Number.isFinite(hrs) || hrs < 0) {
          throw new ValidationError("Hours played must be zero or positive.");
        }
        metadata.hoursPlayed = hrs;
      }
      if (optString(metaIn.completionType, 120)) {
        metadata.completionType = optString(metaIn.completionType, 120);
      }
      break;
    case "anime":
      metadata.studio = reqString(metaIn.studio, "Studio", 120);
      metadata.episodesWatched = Math.max(0, Number(metaIn.episodesWatched) || 0);
      metadata.totalEpisodes = Math.max(1, Number(metaIn.totalEpisodes) || 12);
      if (metaIn.seasons !== undefined && String(metaIn.seasons) !== "") {
        metadata.seasons = Math.max(1, Number(metaIn.seasons) || 1);
      }
      if (optString(metaIn.season, 80)) {
        metadata.season = optString(metaIn.season, 80);
      }
      break;
    case "manga-books": {
      const fmt = String(metaIn.format ?? "Manga");
      metadata.format =
        fmt === "Light Novel" || fmt === "Book" ? fmt : "Manga";
      metadata.author = reqString(metaIn.author, "Author", 120);
      if (optString(metaIn.chaptersOrPages, 80)) {
        metadata.chaptersOrPages = optString(metaIn.chaptersOrPages, 80);
      }
      break;
    }
    case "movies":
      metadata.director = reqString(metaIn.director, "Director", 120);
      metadata.runtimeMinutes = Math.max(
        1,
        Number(metaIn.runtimeMinutes) || 120
      );
      metadata.releaseYear = releaseYear;
      break;
    case "dramas-series":
      metadata.origin = reqString(metaIn.origin, "Origin", 80);
      metadata.seasonsWatched = Math.max(0, Number(metaIn.seasonsWatched) || 1);
      metadata.totalSeasons = Math.max(1, Number(metaIn.totalSeasons) || 1);
      if (metaIn.episodesWatched !== undefined && String(metaIn.episodesWatched) !== "") {
        metadata.episodesWatched = Math.max(0, Number(metaIn.episodesWatched) || 0);
      }
      if (metaIn.totalEpisodes !== undefined && String(metaIn.totalEpisodes) !== "") {
        metadata.totalEpisodes = Math.max(1, Number(metaIn.totalEpisodes) || 1);
      }
      break;
    case "music": {
      metadata.artist = reqString(metaIn.artist, "Artist", 120);
      const rt = String(metaIn.releaseType ?? "Album");
      metadata.releaseType =
        rt === "OST" || rt === "Single" || rt === "EP" ? rt : "Album";
      if (optString(metaIn.favoriteTrack, 160)) {
        metadata.favoriteTrack = optString(metaIn.favoriteTrack, 160);
      }
      break;
    }
  }

  return {
    slug: rawSlug,
    category,
    title,
    subtitle,
    cover_url: coverUrl,
    release_year: releaseYear,
    status,
    rating,
    is_favorite: Boolean(raw.isFavorite),
    is_featured: Boolean(raw.isFeatured),
    is_published: raw.isPublished === undefined ? true : Boolean(raw.isPublished),
    wishlist_priority: wishlistPriority,
    genres,
    tags,
    description,
    personal_review: personalReview,
    review_date: reviewDate,
    completed_at: completionDate ? `${completionDate}T12:00:00Z` : null,
    metadata,
  };
}

export interface DiaryMutationPayload {
  title: string;
  entry_date: string;
  description: string;
  reflection: string | null;
  image_url: string | null;
  related_item_id: string | null;
  mood: string;
}

export function validateDiaryInput(
  raw: Record<string, unknown>
): DiaryMutationPayload {
  const title = reqString(raw.title, "Title", 160);
  const entryDate = optDate(raw.date, "Entry date");
  if (!entryDate) {
    throw new ValidationError("Entry date is required (YYYY-MM-DD).");
  }
  const description = reqString(raw.excerpt, "Entry summary", 2500);
  const reflection = optString(raw.reflection, 5000);
  const mood = reqString(raw.mood, "Mood", 40);

  let relatedItemId: string | null = null;
  if (typeof raw.relatedItemId === "string" && raw.relatedItemId.trim()) {
    const id = raw.relatedItemId.trim();
    if (!UUID_REGEX.test(id)) {
      throw new ValidationError("Linked media item ID must be a valid UUID.");
    }
    relatedItemId = id;
  }

  let imageUrl: string | null = null;
  if (typeof raw.imageUrl === "string" && raw.imageUrl.trim()) {
    imageUrl = sanitizeImageUrl(raw.imageUrl, "Diary image");
  }

  return {
    title,
    entry_date: entryDate,
    description,
    reflection,
    image_url: imageUrl,
    related_item_id: relatedItemId,
    mood,
  };
}

export interface OwnerProfileMutationPayload {
  display_name: string;
  tagline: string;
  bio: string;
  avatar_url: string;
  is_placeholder: boolean;
  social_links: {
    handle: string;
    locationLabel: string;
    favoriteQuote: string;
    interests: OwnerInterest[];
  };
}

export function validateOwnerProfileInput(
  raw: Record<string, unknown>,
  fallbackInterests: OwnerInterest[]
): OwnerProfileMutationPayload {
  const displayName = reqString(raw.name, "Owner name", 100);
  const tagline = reqString(raw.headline, "Headline", 200);
  const bio = reqString(raw.bio, "Personal introduction", 2000);
  const avatarUrl = sanitizeImageUrl(raw.avatarUrl, "Profile picture");
  const handle = optString(raw.handle, 80) ?? "@myverse";
  const locationLabel =
    optString(raw.locationLabel, 120) ?? "Sector 01 · Personal Cosmos";
  const favoriteQuote =
    optString(raw.favoriteQuote, 300) ??
    "Every story we stay up for becomes a star in our personal sky.";

  const interests = Array.isArray(raw.interests)
    ? (raw.interests as OwnerInterest[])
        .filter(
          (item) =>
            item &&
            typeof item.label === "string" &&
            item.label.trim().length > 0 &&
            VALID_CATEGORIES.includes(item.category)
        )
        .map((item, idx) => ({
          id: typeof item.id === "string" && item.id ? item.id : `int-${idx}`,
          label: item.label.trim().slice(0, 80),
          category: item.category,
          note:
            typeof item.note === "string"
              ? item.note.trim().slice(0, 160)
              : "",
        }))
    : fallbackInterests;

  return {
    display_name: displayName,
    tagline,
    bio,
    avatar_url: avatarUrl,
    is_placeholder: Boolean(raw.isPlaceholder),
    social_links: {
      handle,
      locationLabel,
      favoriteQuote,
      interests: interests.length > 0 ? interests : fallbackInterests,
    },
  };
}

export function validateUuid(id: unknown, label = "ID"): string {
  if (typeof id !== "string" || !UUID_REGEX.test(id.trim())) {
    throw new ValidationError(`Invalid ${label}.`);
  }
  return id.trim();
}
