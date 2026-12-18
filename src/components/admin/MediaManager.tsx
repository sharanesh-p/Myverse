"use client";

import React, { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Heart,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  createMediaItemAction,
  deleteMediaItemAction,
  toggleMediaFlagAction,
  updateMediaItemAction,
} from "@/app/admin/actions";
import {
  CATEGORY_LABELS,
  getCreatorLabel,
  STATUS_LABELS,
} from "@/lib/universeFormatters";
import {
  EntertainmentItem,
  MediaCategory,
  MediaStatus,
  WishlistPriority,
} from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ImageUploadField } from "./ImageUploadField";

interface MediaFormState {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  category: MediaCategory;
  status: MediaStatus;
  releaseYear: string;
  personalRating: string;
  wishlistPriority: "" | WishlistPriority;
  genres: string;
  moodTags: string;
  coverImage: string;
  coverAccent: string;
  description: string;
  personalReview: string;
  reviewDate: string;
  startDate: string;
  completionDate: string;
  isFavorite: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  // Category-specific metadata fields
  platform: string;
  developer: string;
  hoursPlayed: string;
  completionType: string;
  studio: string;
  episodesWatched: string;
  totalEpisodes: string;
  seasons: string;
  season: string;
  format: "Manga" | "Light Novel" | "Book";
  author: string;
  chaptersOrPages: string;
  director: string;
  runtimeMinutes: string;
  origin: string;
  seasonsWatched: string;
  totalSeasons: string;
  artist: string;
  releaseType: "Album" | "OST" | "Single" | "EP";
  favoriteTrack: string;
}

const DEFAULT_COVER_BY_CAT: Record<MediaCategory, string> = {
  gaming: "/images/artworks/poster-game.jpg",
  anime: "/images/artworks/poster-anime.jpg",
  "manga-books": "/images/artworks/poster-manga.svg",
  movies: "/images/artworks/poster-cinema.jpg",
  "dramas-series": "/images/artworks/poster-drama.svg",
  music: "/images/artworks/poster-music.jpg",
};

function createEmptyForm(category: MediaCategory = "gaming"): MediaFormState {
  return {
    title: "",
    slug: "",
    subtitle: "",
    category,
    status: "playing",
    releaseYear: String(new Date().getFullYear()),
    personalRating: "9.0",
    wishlistPriority: "",
    genres: "",
    moodTags: "",
    coverImage: DEFAULT_COVER_BY_CAT[category],
    coverAccent: "#8B5CF6",
    description: "",
    personalReview: "",
    reviewDate: "",
    startDate: "",
    completionDate: "",
    isFavorite: false,
    isFeatured: false,
    isPublished: true,
    platform: "PC",
    developer: "",
    hoursPlayed: "0",
    completionType: "",
    studio: "",
    episodesWatched: "0",
    totalEpisodes: "12",
    seasons: "1",
    season: "",
    format: "Manga",
    author: "",
    chaptersOrPages: "",
    director: "",
    runtimeMinutes: "120",
    origin: "Japan",
    seasonsWatched: "1",
    totalSeasons: "1",
    artist: "",
    releaseType: "Album",
    favoriteTrack: "",
  };
}

function itemToFormState(item: EntertainmentItem): MediaFormState {
  const base = createEmptyForm(item.category);
  const m = item.metadata;

  return {
    ...base,
    id: item.id,
    title: item.title,
    slug: item.slug,
    subtitle: item.subtitle ?? "",
    category: item.category,
    status: item.status,
    releaseYear: String(item.releaseYear),
    personalRating: item.personalRating > 0 ? String(item.personalRating) : "",
    wishlistPriority: item.wishlistPriority ?? "",
    genres: item.genres.join(", "),
    moodTags: item.moodTags.join(", "),
    coverImage: item.coverImage,
    coverAccent: item.coverAccent,
    description: item.description,
    personalReview: item.personalReview ?? "",
    reviewDate: item.reviewDate ?? "",
    startDate: item.startDate ?? "",
    completionDate: item.completionDate ?? "",
    isFavorite: item.isFavorite,
    isFeatured: item.isFeatured,
    isPublished: item.isPublished,
    ...(m.kind === "gaming"
      ? {
          platform: m.platform,
          developer: m.developer,
          hoursPlayed: String(m.hoursPlayed ?? 0),
          completionType: m.completionType ?? "",
        }
      : {}),
    ...(m.kind === "anime"
      ? {
          studio: m.studio,
          episodesWatched: String(m.episodesWatched),
          totalEpisodes: String(m.totalEpisodes),
          seasons: String(m.seasons ?? 1),
          season: m.season ?? "",
        }
      : {}),
    ...(m.kind === "manga-books"
      ? {
          format: m.format,
          author: m.author,
          chaptersOrPages: m.chaptersOrPages ?? "",
        }
      : {}),
    ...(m.kind === "movies"
      ? {
          director: m.director,
          runtimeMinutes: String(m.runtimeMinutes),
        }
      : {}),
    ...(m.kind === "dramas-series"
      ? {
          origin: m.origin,
          seasonsWatched: String(m.seasonsWatched),
          totalSeasons: String(m.totalSeasons),
          episodesWatched: String(m.episodesWatched ?? 0),
          totalEpisodes: String(m.totalEpisodes ?? 16),
        }
      : {}),
    ...(m.kind === "music"
      ? {
          artist: m.artist,
          releaseType: m.releaseType,
          favoriteTrack: m.favoriteTrack ?? "",
        }
      : {}),
  };
}

export function MediaManager({
  initialItems,
}: {
  initialItems: EntertainmentItem[];
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | MediaCategory>("all");
  const [publishFilter, setPublishFilter] = useState<"all" | "published" | "draft">("all");
  const [formState, setFormState] = useState<MediaFormState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (publishFilter === "published" && !item.isPublished) return false;
      if (publishFilter === "draft" && item.isPublished) return false;
      if (q) {
        const hay = `${item.title} ${item.slug} ${getCreatorLabel(item)} ${item.genres.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialItems, query, categoryFilter, publishFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState) return;

    const payload: Record<string, unknown> = {
      title: formState.title,
      slug: formState.slug,
      subtitle: formState.subtitle,
      category: formState.category,
      status: formState.status,
      releaseYear: Number(formState.releaseYear),
      personalRating: formState.personalRating,
      wishlistPriority: formState.wishlistPriority || null,
      genres: formState.genres,
      moodTags: formState.moodTags,
      coverImage: formState.coverImage,
      coverAccent: formState.coverAccent,
      description: formState.description,
      personalReview: formState.personalReview,
      reviewDate: formState.reviewDate,
      startDate: formState.startDate,
      completionDate: formState.completionDate,
      isFavorite: formState.isFavorite,
      isFeatured: formState.isFeatured,
      isPublished: formState.isPublished,
      metadata: {
        platform: formState.platform,
        developer: formState.developer,
        hoursPlayed: formState.hoursPlayed,
        completionType: formState.completionType,
        studio: formState.studio,
        episodesWatched: formState.episodesWatched,
        totalEpisodes: formState.totalEpisodes,
        seasons: formState.seasons,
        season: formState.season,
        format: formState.format,
        author: formState.author,
        chaptersOrPages: formState.chaptersOrPages,
        director: formState.director,
        runtimeMinutes: formState.runtimeMinutes,
        origin: formState.origin,
        seasonsWatched: formState.seasonsWatched,
        totalSeasons: formState.totalSeasons,
        artist: formState.artist,
        releaseType: formState.releaseType,
        favoriteTrack: formState.favoriteTrack,
      },
    };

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
      <CosmicCard elevated className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
            Add, edit, publish/unpublish, star, and curate entries across all 6
            MyVerse categories.
          </p>
        </div>

        <GlowButton
          variant="primary"
          size="md"
          onClick={() => setFormState(createEmptyForm("gaming"))}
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
            placeholder="Filter by title, slug, creator, or genre..."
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
            {(Object.keys(CATEGORY_LABELS) as MediaCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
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
            <option value="draft">Drafts Only</option>
          </select>
        </div>
      </CosmicCard>

      {/* Media List */}
      <div className="space-y-3">
        {filteredItems.map((item) => (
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
                  <Link
                    href={`/item/${item.slug}`}
                    className="font-display text-sm sm:text-base font-semibold text-[#F5F3FF] hover:text-[#C084FC] truncate"
                  >
                    {item.title}
                  </Link>
                  <StatusBadge
                    label={item.isPublished ? "Published" : "Draft"}
                    tone={item.isPublished ? "starlight" : "neutral"}
                  />
                  {item.isSampleData && (
                    <StatusBadge label="Sample" tone="sample" />
                  )}
                </div>
                <p className="text-xs text-[#8278A8] truncate">
                  {CATEGORY_LABELS[item.category]} · {STATUS_LABELS[item.status]}{" "}
                  · {item.releaseYear} ·{" "}
                  {item.personalRating > 0
                    ? `${item.personalRating.toFixed(1)}/10`
                    : "TBA"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  handleToggle(item.id, "is_published", !item.isPublished)
                }
                title={item.isPublished ? "Unpublish (set Draft)" : "Publish"}
                className="inline-flex items-center gap-1 rounded-lg border border-[#C084FC]/20 bg-[#090714]/70 px-2.5 py-1.5 text-xs text-[#B7AED4] hover:text-[#F5F3FF] cursor-pointer"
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
                  item.isFavorite ? "Remove from favorites" : "Add to favorites"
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
                onClick={() => setFormState(itemToFormState(item))}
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
        ))}
      </div>

      {/* Create / Edit Modal */}
      {formState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090714]/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? "Edit media entry" : "Add media entry"}
        >
          <CosmicCard
            elevated
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#C084FC]/14 pb-4">
              <h2 className="font-display text-xl font-bold text-[#F5F3FF]">
                {formState.id ? "Edit Media Entry" : "Create Media Entry"}
              </h2>
              <button
                type="button"
                onClick={() => setFormState(null)}
                aria-label="Close form"
                className="p-1.5 rounded-lg text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="media-title" className="text-xs font-medium text-[#C084FC]">
                    Title *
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
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="media-slug" className="text-xs font-medium text-[#C084FC]">
                    Slug (optional, auto-generated if empty)
                  </label>
                  <input
                    id="media-slug"
                    type="text"
                    value={formState.slug}
                    onChange={(e) =>
                      setFormState((prev) =>
                        prev ? { ...prev, slug: e.target.value } : prev
                      )
                    }
                    placeholder="my-cosmic-title"
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="media-category" className="text-xs font-medium text-[#C084FC]">
                    Category *
                  </label>
                  <select
                    id="media-category"
                    value={formState.category}
                    onChange={(e) => {
                      const nextCat = e.target.value as MediaCategory;
                      setFormState((prev) =>
                        prev
                          ? {
                              ...prev,
                              category: nextCat,
                              coverImage: prev.id
                                ? prev.coverImage
                                : DEFAULT_COVER_BY_CAT[nextCat],
                            }
                          : prev
                      );
                    }}
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  >
                    {(Object.keys(CATEGORY_LABELS) as MediaCategory[]).map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="media-status" className="text-xs font-medium text-[#C084FC]">
                    Status *
                  </label>
                  <select
                    id="media-status"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) =>
                        prev
                          ? { ...prev, status: e.target.value as MediaStatus }
                          : prev
                      )
                    }
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  >
                    {(Object.keys(STATUS_LABELS) as MediaStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="media-year" className="text-xs font-medium text-[#C084FC]">
                    Release Year *
                  </label>
                  <input
                    id="media-year"
                    type="number"
                    min={1900}
                    max={2100}
                    required
                    value={formState.releaseYear}
                    onChange={(e) =>
                      setFormState((prev) =>
                        prev ? { ...prev, releaseYear: e.target.value } : prev
                      )
                    }
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="media-rating" className="text-xs font-medium text-[#C084FC]">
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
                          ? { ...prev, personalRating: e.target.value }
                          : prev
                      )
                    }
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  />
                </div>
              </div>

              <ImageUploadField
                id="media-cover"
                label="Cover / Poster Image *"
                value={formState.coverImage}
                onChange={(url) =>
                  setFormState((prev) =>
                    prev ? { ...prev, coverImage: url } : prev
                  )
                }
                bucket="media-covers"
                required
              />

              {/* Category-specific Metadata */}
              <div className="rounded-xl border border-[#C084FC]/16 bg-[#090714]/55 p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C084FC]">
                  {CATEGORY_LABELS[formState.category]} Metadata
                </p>

                {formState.category === "gaming" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Platform (e.g. PC / Steam Deck) *"
                      required
                      value={formState.platform}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, platform: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      placeholder="Developer *"
                      required
                      value={formState.developer}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, developer: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Hours Played"
                      value={formState.hoursPlayed}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, hoursPlayed: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      placeholder="Completion Type (e.g. 100% Clear)"
                      value={formState.completionType}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, completionType: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                  </div>
                )}

                {formState.category === "anime" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Studio *"
                      required
                      value={formState.studio}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, studio: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      placeholder="Season (e.g. Autumn 2026)"
                      value={formState.season}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, season: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Episodes Watched"
                      value={formState.episodesWatched}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, episodesWatched: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Total Episodes"
                      value={formState.totalEpisodes}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, totalEpisodes: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                  </div>
                )}

                {formState.category === "manga-books" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={formState.format}
                      onChange={(e) =>
                        setFormState((p) =>
                          p
                            ? {
                                ...p,
                                format: e.target.value as
                                  | "Manga"
                                  | "Light Novel"
                                  | "Book",
                              }
                            : p
                        )
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    >
                      <option value="Manga">Manga</option>
                      <option value="Light Novel">Light Novel</option>
                      <option value="Book">Book</option>
                    </select>
                    <input
                      placeholder="Author *"
                      required
                      value={formState.author}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, author: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      placeholder="Chapters or Pages"
                      value={formState.chaptersOrPages}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, chaptersOrPages: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                  </div>
                )}

                {formState.category === "movies" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Director *"
                      required
                      value={formState.director}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, director: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Runtime (minutes)"
                      value={formState.runtimeMinutes}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, runtimeMinutes: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                  </div>
                )}

                {formState.category === "dramas-series" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      placeholder="Origin (e.g. South Korea) *"
                      required
                      value={formState.origin}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, origin: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Seasons Watched"
                      value={formState.seasonsWatched}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, seasonsWatched: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Total Seasons"
                      value={formState.totalSeasons}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, totalSeasons: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                  </div>
                )}

                {formState.category === "music" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      placeholder="Artist *"
                      required
                      value={formState.artist}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, artist: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                    <select
                      value={formState.releaseType}
                      onChange={(e) =>
                        setFormState((p) =>
                          p
                            ? {
                                ...p,
                                releaseType: e.target.value as
                                  | "Album"
                                  | "OST"
                                  | "Single"
                                  | "EP",
                              }
                            : p
                        )
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    >
                      <option value="Album">Album</option>
                      <option value="OST">OST</option>
                      <option value="EP">EP</option>
                      <option value="Single">Single</option>
                    </select>
                    <input
                      placeholder="Favorite Track"
                      value={formState.favoriteTrack}
                      onChange={(e) =>
                        setFormState((p) => (p ? { ...p, favoriteTrack: e.target.value } : p))
                      }
                      className="rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  placeholder="Genres (comma-separated)"
                  value={formState.genres}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, genres: e.target.value } : p))
                  }
                  className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                />
                <input
                  placeholder="Mood Tags (comma-separated)"
                  value={formState.moodTags}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, moodTags: e.target.value } : p))
                  }
                  className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="media-desc" className="text-xs font-medium text-[#C084FC]">
                  Description / Synopsis *
                </label>
                <textarea
                  id="media-desc"
                  rows={3}
                  required
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, description: e.target.value } : p))
                  }
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="media-review" className="text-xs font-medium text-[#C084FC]">
                  Personal Review
                </label>
                <textarea
                  id="media-review"
                  rows={3}
                  value={formState.personalReview}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, personalReview: e.target.value } : p))
                  }
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="media-start" className="text-[11px] text-[#8278A8]">
                    Start Date
                  </label>
                  <input
                    id="media-start"
                    type="date"
                    value={formState.startDate}
                    onChange={(e) =>
                      setFormState((p) => (p ? { ...p, startDate: e.target.value } : p))
                    }
                    className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="media-complete" className="text-[11px] text-[#8278A8]">
                    Completion Date
                  </label>
                  <input
                    id="media-complete"
                    type="date"
                    value={formState.completionDate}
                    onChange={(e) =>
                      setFormState((p) =>
                        p ? { ...p, completionDate: e.target.value } : p
                      )
                    }
                    className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714] px-3 py-2 text-xs text-[#F5F3FF]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="media-priority" className="text-[11px] text-[#8278A8]">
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

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#F5F3FF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.isPublished}
                    onChange={(e) =>
                      setFormState((p) => (p ? { ...p, isPublished: e.target.checked } : p))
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
                      setFormState((p) => (p ? { ...p, isFavorite: e.target.checked } : p))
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
                      setFormState((p) => (p ? { ...p, isFeatured: e.target.checked } : p))
                    }
                    className="accent-[#C084FC]"
                  />
                  <span>Featured on Homepage</span>
                </label>
              </div>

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
                  disabled={isPending}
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
