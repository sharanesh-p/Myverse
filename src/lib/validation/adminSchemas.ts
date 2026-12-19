import {
  ActiveMediaCategory,
  MediaStatus,
  OwnerInterest,
  WishlistPriority,
} from "@/types/universe";
import { ACTIVE_CATEGORIES } from "@/lib/universeFormatters";

const VALID_CATEGORIES: ActiveMediaCategory[] = [...ACTIVE_CATEGORIES];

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
      throw new ValidationError(
        `${label} must use https:// or a local /images/ path.`
      );
    }
    return url;
  } catch {
    throw new ValidationError(`${label} must be a valid URL or /images/ path.`);
  }
}

function sanitizeOptionalAudioPath(value: unknown): string | null {
  const path = optString(value, 500);
  if (!path) return null;
  if (path.startsWith("/") || /^https?:\/\//i.test(path) || path.includes("..")) {
    throw new ValidationError("Audio storage path must be a relative music-audio object path.");
  }
  return path;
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

export interface CharacterQuoteInput {
  id?: string;
  quoteText: string;
}

export interface AnimeCharacterInput {
  id?: string;
  name: string;
  imageUrl: string | null;
  quotes: CharacterQuoteInput[];
}

export interface MediaItemMutationPayload {
  slug: string;
  category: ActiveMediaCategory;
  title: string;
  subtitle: string | null;
  cover_url: string;
  release_year: number | null;
  status: MediaStatus | null;
  rating: number | null;
  is_favorite: boolean;
  is_featured: boolean;
  is_published: boolean;
  wishlist_priority: WishlistPriority | null;
  genres: string[];
  tags: string[];
  description: string | null;
  personal_review: string | null;
  review_date: string | null;
  completed_at: string | null;
  related_anime_id: string | null;
  audio_path: string | null;
  metadata: Record<string, unknown>;
}

export interface ValidatedMediaSubmission {
  item: MediaItemMutationPayload;
  characters: AnimeCharacterInput[];
}

function validateAnimeCharactersInput(rawChars: unknown): AnimeCharacterInput[] {
  if (rawChars === undefined || rawChars === null) return [];
  if (!Array.isArray(rawChars)) {
    throw new ValidationError("Favourite characters list is invalid.");
  }
  if (rawChars.length > 40) {
    throw new ValidationError("You can attach at most 40 favourite characters per anime.");
  }

  return rawChars.map((entry, idx) => {
    if (!entry || typeof entry !== "object") {
      throw new ValidationError(`Character #${idx + 1} is malformed.`);
    }
    const obj = entry as Record<string, unknown>;
    const name = reqString(obj.name, `Character #${idx + 1} name`, 120);

    let charId: string | undefined;
    if (typeof obj.id === "string" && obj.id.trim()) {
      charId = validateUuid(obj.id, `Character #${idx + 1} ID`);
    }

    let imageUrl: string | null = null;
    if (typeof obj.imageUrl === "string" && obj.imageUrl.trim()) {
      imageUrl = sanitizeImageUrl(obj.imageUrl, `${name} portrait`);
    }

    const rawQuotes = Array.isArray(obj.quotes) ? obj.quotes : [];
    if (rawQuotes.length > 25) {
      throw new ValidationError(`Character "${name}" may have at most 25 quotes.`);
    }

    const quotes: CharacterQuoteInput[] = [];
    for (const qEntry of rawQuotes) {
      if (!qEntry || typeof qEntry !== "object") continue;
      const qObj = qEntry as Record<string, unknown>;
      const quoteText = optString(qObj.quoteText, 1200);
      if (!quoteText) continue;

      let quoteId: string | undefined;
      if (typeof qObj.id === "string" && qObj.id.trim()) {
        quoteId = validateUuid(qObj.id, "Character quote ID");
      }
      quotes.push({ id: quoteId, quoteText });
    }

    return {
      id: charId,
      name,
      imageUrl,
      quotes,
    };
  });
}

export function validateMediaItemInput(
  raw: Record<string, unknown>,
  editingItemId?: string
): ValidatedMediaSubmission {
  const category = raw.category as ActiveMediaCategory;
  if (!VALID_CATEGORIES.includes(category)) {
    throw new ValidationError(
      "Please select one of the seven supported MyVerse categories."
    );
  }

  const title = reqString(raw.title, "Title", 160);
  const rawSlug = optString(raw.slug, 120) ?? slugifyTitle(title);
  if (!rawSlug || !SLUG_REGEX.test(rawSlug)) {
    throw new ValidationError(
      "Slug may contain only lowercase letters, numbers, and hyphens."
    );
  }

  const coverUrl = sanitizeImageUrl(raw.coverImage, "Cover image");
  const subtitle = optString(raw.subtitle, 200);

  let status: MediaStatus | null = null;
  if (raw.status !== undefined && raw.status !== null && String(raw.status).trim() !== "") {
    const parsedStatus = String(raw.status).trim() as MediaStatus;
    if (!VALID_STATUSES.includes(parsedStatus)) {
      throw new ValidationError("Invalid media status.");
    }
    status = parsedStatus;
  }

  let releaseYear: number | null = null;
  if (
    raw.releaseYear !== undefined &&
    raw.releaseYear !== null &&
    String(raw.releaseYear).trim() !== ""
  ) {
    const parsedYear = Number(raw.releaseYear);
    if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > 2100) {
      throw new ValidationError("Release year must be between 1900 and 2100.");
    }
    releaseYear = parsedYear;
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
    rating = parsedRating === 0 ? null : Number(parsedRating.toFixed(1));
  }

  let wishlistPriority: WishlistPriority | null = null;
  if (raw.wishlistPriority && String(raw.wishlistPriority).trim() !== "") {
    const p = String(raw.wishlistPriority).trim() as WishlistPriority;
    if (!VALID_PRIORITIES.includes(p)) {
      throw new ValidationError("Invalid wishlist priority.");
    }
    wishlistPriority = p;
  }

  const isAnime = category === "anime";
  const description = isAnime ? null : optString(raw.description, 2500);
  const personalReview = isAnime ? null : optString(raw.personalReview, 5000);
  const reviewDate = isAnime ? null : optDate(raw.reviewDate, "Review date");
  const completionDate = optDate(raw.completionDate, "Completion date");
  const startDate = optDate(raw.startDate, "Start date");
  const genres = parseStringList(raw.genres, 10);
  const tags = parseStringList(raw.moodTags, 10);

  const coverAccent = optString(raw.coverAccent, 24) ?? "#8B5CF6";
  const metadata: Record<string, unknown> = {
    coverAccent,
    ...(startDate ? { startDate } : {}),
  };

  let relatedAnimeId: string | null = null;
  let audioPath: string | null = null;
  let characters: AnimeCharacterInput[] = [];

  if (category === "anime") {
    characters = validateAnimeCharactersInput(raw.characters);
  } else if (Array.isArray(raw.characters) && raw.characters.length > 0) {
    throw new ValidationError(
      "Favourite characters are only supported for Anime entries."
    );
  }

  if (category === "manga") {
    const rawAnimeId = optString(raw.relatedAnimeId, 64);
    if (rawAnimeId) {
      relatedAnimeId = validateUuid(rawAnimeId, "Related anime");
      if (editingItemId && relatedAnimeId === editingItemId) {
        throw new ValidationError("An entry cannot link to itself.");
      }
    }
  } else if (optString(raw.relatedAnimeId, 64)) {
    throw new ValidationError(
      "Related anime links are only supported for Manga entries."
    );
  }

  if (category === "music") {
    audioPath = sanitizeOptionalAudioPath(raw.audioPath);
  } else if (optString(raw.audioPath, 500)) {
    throw new ValidationError("Audio files are only supported for Music entries.");
  }

  return {
    item: {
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
      related_anime_id: relatedAnimeId,
      audio_path: audioPath,
      metadata,
    },
    characters,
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
        .map((item) => {
          const cat =
            String(item?.category) === "manga-books"
              ? ("manga" as ActiveMediaCategory)
              : String(item?.category) === "dramas-series"
                ? ("dramas" as ActiveMediaCategory)
                : item?.category;
          return { ...item, category: cat };
        })
        .filter(
          (item) =>
            item &&
            typeof item.label === "string" &&
            item.label.trim().length > 0 &&
            VALID_CATEGORIES.includes(item.category as ActiveMediaCategory)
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
      interests,
    },
  };
}

export function validateUuid(value: unknown, label = "ID"): string {
  if (typeof value !== "string" || !UUID_REGEX.test(value.trim())) {
    throw new ValidationError(`Invalid ${label}.`);
  }
  return value.trim();
}
