"use client";

import React, { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Eye,
  EyeOff,
  Heart,
  Link2,
  Music2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  createMediaItemAction,
  deleteMediaItemAction,
  toggleMediaFlagAction,
  updateMediaItemAction,
} from "@/app/admin/actions";
import {
  ACTIVE_CATEGORIES,
  ALL_CATEGORY_LABELS,
  CATEGORY_LABELS,
  getCategoryLabel,
  isActiveCategory,
  isLegacyCategory,
  STATUS_LABELS,
} from "@/lib/universeFormatters";
import {
  ActiveMediaCategory,
  EntertainmentItem,
  MediaCategory,
  MediaStatus,
  WishlistPriority,
} from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ImageUploadField } from "./ImageUploadField";
import { AudioUploadField } from "./AudioUploadField";
import {
  AnimeCharacterDraft,
  AnimeCharactersField,
} from "./AnimeCharactersField";

interface MediaFormState {
  id?: string;
  originalCategory?: MediaCategory;
  isLockedAnimeCategory?: boolean;
  /** Empty string until owner chooses one of the 7 categories (e.g. for new entry or reclassifying legacy) */
  category: "" | ActiveMediaCategory;
  title: string;
  slug: string;
  coverImage: string;
  coverAccent: string;
  // Category-specific relational/asset fields
  characters: AnimeCharacterDraft[];
  relatedAnimeId: string;
  audioPath: string;
  audioPreviewUrl?: string;
  // Visibility & curation flags
  isFavorite: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  // Optional archive metadata (collapsed by default on Create; preserved on Edit)
  showOptionalDetails: boolean;
  status: "" | MediaStatus;
  releaseYear: string;
  personalRating: string;
  wishlistPriority: "" | WishlistPriority;
  genres: string;
  moodTags: string;
  description: string;
  personalReview: string;
  reviewDate: string;
  startDate: string;
  completionDate: string;
}

const DEFAULT_COVER_BY_CAT: Record<ActiveMediaCategory, string> = {
  gaming: "/images/artworks/poster-game.jpg",
  anime: "/images/artworks/poster-anime.jpg",
  manga: "/images/artworks/poster-manga.svg",
  movies: "/images/artworks/poster-cinema.jpg",
  "web-series": "/images/artworks/poster-drama.svg",
  dramas: "/images/artworks/poster-drama.svg",
  music: "/images/artworks/poster-music.jpg",
};

const ALL_DEFAULT_COVERS = new Set(Object.values(DEFAULT_COVER_BY_CAT));

const TITLE_LABEL_BY_CAT: Record<ActiveMediaCategory, string> = {
  gaming: "Game Name *",
  anime: "Anime Name *",
  manga: "Manga Name *",
  movies: "Movie Name *",
  "web-series": "Web Series Name *",
  dramas: "Drama Name *",
  music: "Song Name *",
};

const COVER_LABEL_BY_CAT: Record<ActiveMediaCategory, string> = {
  gaming: "Game Cover Image *",
  anime: "Anime Cover Image *",
  manga: "Manga Cover Image *",
  movies: "Movie Cover Image *",
  "web-series": "Web Series Cover Image *",
  dramas: "Drama Cover Image *",
  music: "Song Cover / Artwork *",
};

function createEmptyForm(
  category: "" | ActiveMediaCategory = ""
): MediaFormState {
  return {
    category,
    title: "",
    slug: "",
    coverImage: category ? DEFAULT_COVER_BY_CAT[category] : "",
    coverAccent: "#8B5CF6",
    characters: [],
    relatedAnimeId: "",
    audioPath: "",
    audioPreviewUrl: undefined,
    isFavorite: false,
    isFeatured: false,
    isPublished: true,
    showOptionalDetails: false,
    status: "",
    releaseYear: "",
    personalRating: "",
    wishlistPriority: "",
    genres: "",
    moodTags: "",
    description: "",
    personalReview: "",
    reviewDate: "",
    startDate: "",
    completionDate: "",
  };
}

function itemToFormState(
  item: EntertainmentItem,
  hasLinkedManga: boolean
): MediaFormState {
  const activeCategory: "" | ActiveMediaCategory = isActiveCategory(
    item.category
  )
    ? item.category
    : "";

  const isAnime = activeCategory === "anime";
  const isLockedAnimeCategory =
    item.category === "anime" &&
    ((item.characters?.length ?? 0) > 0 || hasLinkedManga);

  const characterDrafts: AnimeCharacterDraft[] =
    item.category === "anime"
      ? (item.characters ?? []).map((c) => ({
          localKey: `char-${c.id}`,
          id: c.id,
          name: c.name,
          imageUrl: c.imageUrl ?? "",
          quotes: c.quotes.map((q) => ({
            localKey: `quote-${q.id}`,
            id: q.id,
            quoteText: q.quoteText,
          })),
        }))
      : [];

  return {
    id: item.id,
    originalCategory: item.category,
    isLockedAnimeCategory,
    category: activeCategory,
    title: item.title,
    slug: item.slug,
    coverImage: item.coverImage,
    coverAccent: item.coverAccent,
    characters: characterDrafts,
    relatedAnimeId:
      item.category === "manga" ? (item.relatedAnimeId ?? "") : "",
    audioPath: item.category === "music" ? (item.audioPath ?? "") : "",
    audioPreviewUrl: item.category === "music" ? item.audioUrl : undefined,
    isFavorite: item.isFavorite,
    isFeatured: item.isFeatured,
    isPublished: item.isPublished,
    showOptionalDetails: false,
    status: item.status ?? "",
    releaseYear: item.releaseYear ? String(item.releaseYear) : "",
    personalRating:
      item.personalRating > 0 ? String(item.personalRating) : "",
    wishlistPriority: item.wishlistPriority ?? "",
    genres: item.genres.join(", "),
    moodTags: item.moodTags.join(", "),
    description: isAnime ? "" : (item.description ?? ""),
    personalReview: isAnime ? "" : (item.personalReview ?? ""),
    reviewDate: isAnime ? "" : (item.reviewDate ?? ""),
    startDate: item.startDate ?? "",
    completionDate: item.completionDate ?? "",
  };
}

export function MediaManager({
  initialItems,
}: {
  initialItems: EntertainmentItem[];
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | MediaCategory>(
    "all"
  );
  const [publishFilter, setPublishFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [formState, setFormState] = useState<MediaFormState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const animeOptions = useMemo(
    () =>
      initialItems
        .filter((i) => i.category === "anime")
        .sort((a, b) => a.title.localeCompare(b.title)),
    [initialItems]
  );

  const animeIdsReferencedByManga = useMemo(
    () =>
      new Set(
        initialItems
          .filter((i) => i.category === "manga" && i.relatedAnimeId)
          .map((i) => i.relatedAnimeId as string)
      ),
    [initialItems]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter)
        return false;
      if (publishFilter === "published" && !item.isPublished) return false;
      if (publishFilter === "draft" && item.isPublished) return false;
      if (q) {
        const hay =
          `${item.title} ${item.slug} ${item.genres.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialItems, query, categoryFilter, publishFilter]);

  const handleCategoryChange = (nextCat: "" | ActiveMediaCategory) => {
    setFormState((prev) => {
      if (!prev) return prev;
      if (prev.isLockedAnimeCategory && nextCat !== "anime") {
        return prev;
      }

      const shouldSwapDefaultCover =
        !prev.coverImage || ALL_DEFAULT_COVERS.has(prev.coverImage);

      return {
        ...prev,
        category: nextCat,
        coverImage: shouldSwapDefaultCover
          ? nextCat
            ? DEFAULT_COVER_BY_CAT[nextCat]
            : ""
          : prev.coverImage,
        // Clear incompatible category-specific state when switching categories
        characters: nextCat === "anime" ? prev.characters : [],
        relatedAnimeId: nextCat === "manga" ? prev.relatedAnimeId : "",
        audioPath: nextCat === "music" ? prev.audioPath : "",
        audioPreviewUrl: nextCat === "music" ? prev.audioPreviewUrl : undefined,
        description: nextCat === "anime" ? "" : prev.description,
        personalReview: nextCat === "anime" ? "" : prev.personalReview,
        reviewDate: nextCat === "anime" ? "" : prev.reviewDate,
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState) return;
    if (!formState.category) {
      setFeedback({
        ok: false,
        message: "Please select one of the 7 categories first.",
      });
      return;
    }

    const activeCat = formState.category;

    const payload: Record<string, unknown> = {
      category: activeCat,
      title: formState.title,
      slug: formState.slug,
      coverImage: formState.coverImage,
      coverAccent: formState.coverAccent,
      isFavorite: formState.isFavorite,
      isFeatured: formState.isFeatured,
      isPublished: formState.isPublished,
      status: formState.status || null,
      releaseYear: formState.releaseYear ? Number(formState.releaseYear) : null,
      personalRating: formState.personalRating || null,
      wishlistPriority: formState.wishlistPriority || null,
      genres: formState.genres,
      moodTags: formState.moodTags,
      startDate: formState.startDate || null,
      completionDate: formState.completionDate || null,
    };

    if (activeCat === "anime") {
      payload.characters = formState.characters.map((c) => ({
        ...(c.id ? { id: c.id } : {}),
        name: c.name,
        imageUrl: c.imageUrl || null,
        quotes: c.quotes
          .filter((q) => q.quoteText.trim().length > 0)
          .map((q) => ({
            ...(q.id ? { id: q.id } : {}),
            quoteText: q.quoteText,
          })),
      }));
    } else {
      payload.description = formState.description || null;
      payload.personalReview = formState.personalReview || null;
      payload.reviewDate = formState.reviewDate || null;
    }

    if (activeCat === "manga") {
      payload.relatedAnimeId = formState.relatedAnimeId || null;
    }

    if (activeCat === "music") {
      payload.audioPath = formState.audioPath || null;
    }

    startTransition(async () => {
      const res = formState.id
        ? await updateMediaItemAction(formState.id, payload)
        : await createMediaItemAction(payload);
      setFeedback(res);
      if (res.ok) {
        setFormState(null);
      }
    });
  };

  const handleToggle = (
    id: string,
    field: "is_published" | "is_favorite" | "is_featured",
    nextVal: boolean
  ) => {
    startTransition(async () => {
      const res = await toggleMediaFlagAction(id, field, nextVal);
      setFeedback(res);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteMediaItemAction(id);
      setFeedback(res);
      setConfirmDeleteId(null);
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard
        elevated
        className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <StatusBadge label="Media Management" tone="nebula" />
            <span className="font-mono-tabular text-xs text-[#8278A8]">
              {initialItems.length} total records
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
            Media Library
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#B7AED4]">
            Manage entries across all 7 MyVerse categories, anime characters &amp;
            quotes, manga connections, and private music audio.
          </p>
        </div>

        <GlowButton
          variant="primary"
          size="md"
          onClick={() => setFormState(createEmptyForm(""))}
        >
          <Plus className="h-4 w-4" aria-hidden />
          <span>Add Media Entry</span>
        </GlowButton>
      </CosmicCard>

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
            feedback.ok
              ? "border-[#8B5CF6]/40 bg-[#522B91]/25 text-[#F5F3FF]"
              : "border-[#EC4899]/40 bg-[#EC4899]/14 text-[#F9A8D4]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss status message"
            className="p-1 text-[#B7AED4] hover:text-[#F5F3FF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <CosmicCard className="p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C084FC]"
            aria-hidden
          />
          <input
            id="admin-media-search"
            name="admin-media-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, slug, or genre..."
            className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714]/75 py-2 pl-10 pr-3 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "all" | MediaCategory)
            }
            className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] cursor-pointer"
          >
            <option value="all">Category: All</option>
            {ACTIVE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
            <option value="manga-books">
              {ALL_CATEGORY_LABELS["manga-books"]}
            </option>
          </select>

          <select
            aria-label="Filter by publish visibility"
            value={publishFilter}
            onChange={(e) =>
              setPublishFilter(
                e.target.value as "all" | "published" | "draft"
              )
            }
            className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] cursor-pointer"
          >
            <option value="all">Visibility: All</option>
            <option value="published">Published Only</option>
            <option value="draft">Drafts / Archived</option>
          </select>
        </div>
      </CosmicCard>

      {/* Media List */}
      <div className="space-y-3">
        {filteredItems.map((item) => {
          const isLegacy = isLegacyCategory(item.category);
          return (
            <CosmicCard
              key={item.id}
              className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative h-16 w-12 shrink-0 rounded-lg overflow-hidden border border-[#C084FC]/20 bg-[#090714]">
                  <Image
                    src={item.coverImage}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {isLegacy ? (
                      <span className="font-display text-sm sm:text-base font-semibold text-[#B7AED4] truncate">
                        {item.title}
                      </span>
                    ) : (
                      <Link
                        href={`/item/${item.slug}`}
                        className="font-display text-sm sm:text-base font-semibold text-[#F5F3FF] hover:text-[#C084FC] truncate"
                      >
                        {item.title}
                      </Link>
                    )}

                    {isLegacy ? (
                      <StatusBadge label="Archived Legacy" tone="neutral" />
                    ) : (
                      <StatusBadge
                        label={item.isPublished ? "Published" : "Draft"}
                        tone={item.isPublished ? "starlight" : "neutral"}
                      />
                    )}

                    {item.isSampleData && (
                      <StatusBadge label="Sample" tone="sample" />
                    )}

                    {item.category === "anime" &&
                      (item.characters?.length ?? 0) > 0 && (
                        <StatusBadge
                          label={`${item.characters?.length} characters`}
                          tone="nebula"
                        />
                      )}

                    {item.category === "manga" && item.relatedAnime && (
                      <StatusBadge
                        label={`Anime: ${item.relatedAnime.title}`}
                        tone="nebula"
                      />
                    )}

                    {item.category === "music" && item.audioPath && (
                      <StatusBadge label="Audio Ready" tone="supernova" />
                    )}
                  </div>

                  <p className="text-xs text-[#8278A8] truncate">
                    {getCategoryLabel(item.category)}
                    {item.status ? ` · ${STATUS_LABELS[item.status]}` : ""}
                    {item.releaseYear ? ` · ${item.releaseYear}` : ""}
                    {item.personalRating > 0
                      ? ` · ${item.personalRating.toFixed(1)}/10`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isPending || isLegacy}
                  onClick={() =>
                    handleToggle(item.id, "is_published", !item.isPublished)
                  }
                  title={
                    isLegacy
                      ? "Archived legacy entries cannot be published without selecting an active category"
                      : item.isPublished
                        ? "Unpublish (set Draft)"
                        : "Publish"
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C084FC]/20 bg-[#090714]/70 px-2.5 py-1.5 text-xs text-[#B7AED4] hover:text-[#F5F3FF] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {item.isPublished ? (
                    <Eye className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-[#8278A8]" aria-hidden />
                  )}
                  <span>{item.isPublished ? "Published" : "Draft"}</span>
                </button>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    handleToggle(item.id, "is_favorite", !item.isFavorite)
                  }
                  aria-label={
                    item.isFavorite
                      ? "Remove from favorites"
                      : "Add to favorites"
                  }
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    item.isFavorite
                      ? "border-[#EC4899]/40 bg-[#EC4899]/18 text-[#EC4899]"
                      : "border-[#C084FC]/20 bg-[#090714]/70 text-[#8278A8] hover:text-[#F5F3FF]"
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${item.isFavorite ? "fill-current" : ""}`}
                  />
                </button>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    handleToggle(item.id, "is_featured", !item.isFeatured)
                  }
                  aria-label={
                    item.isFeatured ? "Unfeature item" : "Feature item"
                  }
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    item.isFeatured
                      ? "border-[#8B5CF6]/45 bg-[#8B5CF6]/20 text-[#C084FC]"
                      : "border-[#C084FC]/20 bg-[#090714]/70 text-[#8278A8] hover:text-[#F5F3FF]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setFormState(
                      itemToFormState(
                        item,
                        animeIdsReferencedByManga.has(item.id)
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C084FC]/25 bg-[#522B91]/30 px-2.5 py-1.5 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/55 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg bg-[#EC4899] px-2.5 py-1.5 text-xs font-semibold text-[#F5F3FF] cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-[#C084FC]/20 px-2 py-1.5 text-xs text-[#B7AED4] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 text-[#F9A8D4] hover:bg-[#EC4899]/25 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </CosmicCard>
          );
        })}
      </div>

      {/* Category-First Dynamic Create / Edit Modal */}
      {formState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090714]/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? "Edit media entry" : "Create media entry"}
        >
          <CosmicCard
            elevated
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#C084FC]/14 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F5F3FF]">
                  {formState.id ? "Edit Media Entry" : "Create Media Entry"}
                </h2>
                <p className="text-xs text-[#8278A8] mt-0.5">
                  Select a category first—only relevant fields will appear.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormState(null)}
                aria-label="Close form"
                className="p-1.5 rounded-lg text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formState.originalCategory &&
              isLegacyCategory(formState.originalCategory) && (
                <div className="rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/12 px-4 py-3 text-xs text-[#F9A8D4] flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
                  <span>
                    This is an archived legacy entry (
                    {getCategoryLabel(formState.originalCategory)}). Keep it
                    closed to leave it archived, or choose one of the 7 active
                    categories below if you want to reclassify and edit it.
                  </span>
                </div>
              )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* STEP 1: CATEGORY SELECTOR FIRST */}
              <div className="space-y-2 rounded-xl border border-[#C084FC]/22 bg-[#090714]/65 p-4">
                <label
                  htmlFor="media-category"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#C084FC]"
                >
                  1. Category *
                </label>

                <select
                  id="media-category"
                  required
                  disabled={Boolean(formState.isLockedAnimeCategory)}
                  value={formState.category}
                  onChange={(e) =>
                    handleCategoryChange(
                      e.target.value as "" | ActiveMediaCategory
                    )
                  }
                  className="w-full rounded-xl border border-[#C084FC]/28 bg-[#090714] px-3.5 py-2.5 text-sm font-medium text-[#F5F3FF] focus:border-[#C084FC]/70 focus:outline-none disabled:opacity-65 disabled:cursor-not-allowed"
                >
                  <option value="" disabled>
                    Select a category (Gaming, Anime, Manga, Movies, Web Series, Dramas, Music)...
                  </option>
                  {ACTIVE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>

                {formState.isLockedAnimeCategory && (
                  <p className="text-[11px] text-[#C084FC]">
                    Category cannot be changed away from Anime while favourite characters or linked Manga entries remain attached.
                  </p>
                )}
              </div>

              {/* STEP 2: CATEGORY-SPECIFIC FIELDS ONLY AFTER CATEGORY IS CHOSEN */}
              {!formState.category ? (
                <div className="rounded-xl border border-dashed border-[#C084FC]/22 bg-[#090714]/45 px-5 py-8 text-center space-y-2">
                  <Sparkles
                    className="h-5 w-5 text-[#C084FC] mx-auto"
                    aria-hidden
                  />
                  <p className="text-sm font-medium text-[#F5F3FF]">
                    Choose a category above to continue
                  </p>
                  <p className="text-xs text-[#8278A8]">
                    Each MyVerse category displays only its own clean, tailored fields.
                  </p>
                </div>
              ) : (
                <div key={formState.category} className="space-y-5">
                  {/* Core Name & Cover */}
                  <div className="space-y-4 rounded-xl border border-[#C084FC]/18 bg-[#090714]/50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
                        2. {CATEGORY_LABELS[formState.category]} Details
                      </span>
                      <StatusBadge
                        label={CATEGORY_LABELS[formState.category]}
                        tone="nebula"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="media-title"
                        className="text-xs font-medium text-[#C084FC]"
                      >
                        {TITLE_LABEL_BY_CAT[formState.category]}
                      </label>
                      <input
                        id="media-title"
                        type="text"
                        required
                        value={formState.title}
                        onChange={(e) =>
                          setFormState((prev) =>
                            prev ? { ...prev, title: e.target.value } : prev
                          )
                        }
                        placeholder={`Enter ${CATEGORY_LABELS[formState.category].toLowerCase()} name...`}
                        className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
                      />
                    </div>

                    <ImageUploadField
                      id="media-cover"
                      label={COVER_LABEL_BY_CAT[formState.category]}
                      value={formState.coverImage}
                      onChange={(url) =>
                        setFormState((prev) =>
                          prev ? { ...prev, coverImage: url } : prev
                        )
                      }
                      bucket="media-covers"
                      placeholder={DEFAULT_COVER_BY_CAT[formState.category]}
                      required
                    />
                  </div>

                  {/* ANIME: Favourite Characters & Quotes (no description / no review) */}
                  {formState.category === "anime" && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#8278A8] px-1">
                        <Users
                          className="h-3.5 w-3.5 text-[#C084FC]"
                          aria-hidden
                        />
                        <span>
                          Anime entries showcase cover artwork, favourite characters, and character quotes (no anime description or personal review).
                        </span>
                      </div>
                      <AnimeCharactersField
                        characters={formState.characters}
                        onChange={(characters) =>
                          setFormState((prev) =>
                            prev ? { ...prev, characters } : prev
                          )
                        }
                      />
                    </div>
                  )}

                  {/* MANGA: Optional Related Anime dropdown */}
                  {formState.category === "manga" && (
                    <div className="space-y-2 rounded-xl border border-[#C084FC]/20 bg-[#090714]/60 p-4">
                      <label
                        htmlFor="media-related-anime"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#C084FC]"
                      >
                        <Link2 className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
                        <span>Connected Anime Adaptation (Optional)</span>
                      </label>
                      <select
                        id="media-related-anime"
                        value={formState.relatedAnimeId}
                        onChange={(e) =>
                          setFormState((prev) =>
                            prev
                              ? { ...prev, relatedAnimeId: e.target.value }
                              : prev
                          )
                        }
                        className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714] px-3.5 py-2.5 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none"
                      >
                        <option value="">
                          None — standalone Manga entry
                        </option>
                        {animeOptions.map((anime) => (
                          <option key={anime.id} value={anime.id}>
                            {anime.title}
                            {anime.isPublished ? "" : " (Draft)"}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-[#8278A8]">
                        Only entries in the Anime category appear here. Visitors will see the linked anime when both entries are published.
                      </p>
                    </div>
                  )}

                  {/* MUSIC: Direct signed upload to private music-audio bucket */}
                  {formState.category === "music" && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#8278A8] px-1">
                        <Music2
                          className="h-3.5 w-3.5 text-[#EC4899]"
                          aria-hidden
                        />
                        <span>
                          Audio files upload directly to MyVerse&apos;s private{" "}
                          <code>music-audio</code> bucket and stream via time-limited signed URLs.
                        </span>
                      </div>
                      <AudioUploadField
                        title={formState.title}
                        audioPath={formState.audioPath}
                        previewUrl={formState.audioPreviewUrl}
                        onChange={(audioPath, audioPreviewUrl) =>
                          setFormState((prev) =>
                            prev
                              ? { ...prev, audioPath, audioPreviewUrl }
                              : prev
                          )
                        }
                      />
                    </div>
                  )}

                  {/* Optional Archive Details (collapsible to keep creation clean & preserve edits) */}
                  <div className="rounded-xl border border-[#C084FC]/14 bg-[#090714]/45">
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) =>
                          prev
                            ? {
                                ...prev,
                                showOptionalDetails: !prev.showOptionalDetails,
                              }
                            : prev
                        )
                      }
                      aria-expanded={formState.showOptionalDetails}
                      className="w-full flex items-center justify-between px-4 py-3 text-xs font-medium text-[#B7AED4] hover:text-[#F5F3FF] cursor-pointer"
                    >
                      <span>
                        Optional Archive Details (Slug, Status, Rating, Genres
                        {formState.category !== "anime"
                          ? ", Description & Review"
                          : ""}
                        )
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#C084FC] transition-transform ${
                          formState.showOptionalDetails ? "rotate-180" : ""
                        }`}
                        aria-hidden
                      />
                    </button>

                    {formState.showOptionalDetails && (
                      <div className="px-4 pb-4 pt-2 space-y-4 border-t border-[#C084FC]/12">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label
                              htmlFor="media-slug"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Custom Slug (auto-generated if empty)
                            </label>
                            <input
                              id="media-slug"
                              type="text"
                              value={formState.slug}
                              onChange={(e) =>
                                setFormState((prev) =>
                                  prev
                                    ? { ...prev, slug: e.target.value }
                                    : prev
                                )
                              }
                              placeholder="my-cosmic-title"
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor="media-status"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Progress Status
                            </label>
                            <select
                              id="media-status"
                              value={formState.status}
                              onChange={(e) =>
                                setFormState((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        status: e.target.value as
                                          | ""
                                          | MediaStatus,
                                      }
                                    : prev
                                )
                              }
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            >
                              <option value="">None</option>
                              {(
                                Object.keys(STATUS_LABELS) as MediaStatus[]
                              ).map((s) => (
                                <option key={s} value={s}>
                                  {STATUS_LABELS[s]}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor="media-year"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Release Year
                            </label>
                            <input
                              id="media-year"
                              type="number"
                              min={1900}
                              max={2100}
                              value={formState.releaseYear}
                              onChange={(e) =>
                                setFormState((prev) =>
                                  prev
                                    ? { ...prev, releaseYear: e.target.value }
                                    : prev
                                )
                              }
                              placeholder="Optional"
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor="media-rating"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Personal Rating (0–10)
                            </label>
                            <input
                              id="media-rating"
                              type="number"
                              step="0.1"
                              min={0}
                              max={10}
                              value={formState.personalRating}
                              onChange={(e) =>
                                setFormState((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        personalRating: e.target.value,
                                      }
                                    : prev
                                )
                              }
                              placeholder="Optional"
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            placeholder="Genres (comma-separated)"
                            aria-label="Genres"
                            value={formState.genres}
                            onChange={(e) =>
                              setFormState((p) =>
                                p ? { ...p, genres: e.target.value } : p
                              )
                            }
                            className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                          />
                          <input
                            placeholder="Mood Tags (comma-separated)"
                            aria-label="Mood Tags"
                            value={formState.moodTags}
                            onChange={(e) =>
                              setFormState((p) =>
                                p ? { ...p, moodTags: e.target.value } : p
                              )
                            }
                            className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                          />
                        </div>

                        {formState.category !== "anime" && (
                          <>
                            <div className="space-y-1">
                              <label
                                htmlFor="media-desc"
                                className="text-[11px] text-[#8278A8]"
                              >
                                Description (Optional)
                              </label>
                              <textarea
                                id="media-desc"
                                rows={2}
                                value={formState.description}
                                onChange={(e) =>
                                  setFormState((p) =>
                                    p
                                      ? { ...p, description: e.target.value }
                                      : p
                                  )
                                }
                                className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                              />
                            </div>

                            <div className="space-y-1">
                              <label
                                htmlFor="media-review"
                                className="text-[11px] text-[#8278A8]"
                              >
                                Personal Review (Optional)
                              </label>
                              <textarea
                                id="media-review"
                                rows={2}
                                value={formState.personalReview}
                                onChange={(e) =>
                                  setFormState((p) =>
                                    p
                                      ? {
                                          ...p,
                                          personalReview: e.target.value,
                                        }
                                      : p
                                  )
                                }
                                className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                              />
                            </div>
                          </>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label
                              htmlFor="media-start"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Start Date
                            </label>
                            <input
                              id="media-start"
                              type="date"
                              value={formState.startDate}
                              onChange={(e) =>
                                setFormState((p) =>
                                  p ? { ...p, startDate: e.target.value } : p
                                )
                              }
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label
                              htmlFor="media-complete"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Completion Date
                            </label>
                            <input
                              id="media-complete"
                              type="date"
                              value={formState.completionDate}
                              onChange={(e) =>
                                setFormState((p) =>
                                  p
                                    ? { ...p, completionDate: e.target.value }
                                    : p
                                )
                              }
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            />
                          </div>
                          <div className="space-y-1">
                            <label
                              htmlFor="media-priority"
                              className="text-[11px] text-[#8278A8]"
                            >
                              Wishlist Priority
                            </label>
                            <select
                              id="media-priority"
                              value={formState.wishlistPriority}
                              onChange={(e) =>
                                setFormState((p) =>
                                  p
                                    ? {
                                        ...p,
                                        wishlistPriority: e.target.value as
                                          | ""
                                          | WishlistPriority,
                                      }
                                    : p
                                )
                              }
                              className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                            >
                              <option value="">None</option>
                              <option value="Next Up">Next Up</option>
                              <option value="High">High</option>
                              <option value="Medium">Medium</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Visibility & Curation Flags */}
                  <div className="flex flex-wrap gap-5 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-[#F5F3FF] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.isPublished}
                        onChange={(e) =>
                          setFormState((p) =>
                            p ? { ...p, isPublished: e.target.checked } : p
                          )
                        }
                        className="accent-[#8B5CF6]"
                      />
                      <span>Published to Public Visitors</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs text-[#F5F3FF] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.isFavorite}
                        onChange={(e) =>
                          setFormState((p) =>
                            p ? { ...p, isFavorite: e.target.checked } : p
                          )
                        }
                        className="accent-[#EC4899]"
                      />
                      <span>Favorite (Hall of Fame)</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs text-[#F5F3FF] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.isFeatured}
                        onChange={(e) =>
                          setFormState((p) =>
                            p ? { ...p, isFeatured: e.target.checked } : p
                          )
                        }
                        className="accent-[#C084FC]"
                      />
                      <span>Featured on Homepage</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-[#C084FC]/14">
                <GlowButton
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => setFormState(null)}
                >
                  Cancel
                </GlowButton>
                <GlowButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isPending || !formState.category}
                >
                  {isPending
                    ? "Saving..."
                    : formState.id
                      ? "Save Changes"
                      : "Create Entry"}
                </GlowButton>
              </div>
            </form>
          </CosmicCard>
        </div>
      )}
    </div>
  );
}
