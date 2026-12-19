"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Clapperboard,
  Gamepad2,
  Heart,
  Music2,
  RotateCcw,
  Sparkles,
  Tv,
} from "lucide-react";
import { ActiveMediaCategory, EntertainmentItem } from "@/types/universe";
import {
  getCreatorLabel,
  STATUS_LABELS,
} from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  CollectionToolbar,
  FilterSelectOption,
  SortOption,
  ViewMode,
} from "./CollectionToolbar";
import { CollectionGrid } from "./CollectionGrid";
import { CollectionList } from "./CollectionList";
import { EmptyFilterState } from "./EmptyFilterState";
import { cn } from "@/lib/cn";

interface CollectionExplorerProps {
  category: ActiveMediaCategory;
  title: string;
  subtitle: string;
  description: string;
  items: EntertainmentItem[];
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}

const CATEGORY_ICONS: Record<
  ActiveMediaCategory,
  React.ComponentType<{ className?: string }>
> = {
  gaming: Gamepad2,
  anime: Sparkles,
  manga: BookOpen,
  "web-series": Tv,
  dramas: Clapperboard,
  music: Music2,
};

export function CollectionExplorer({
  category,
  title,
  subtitle,
  description,
  items,
  source,
  hasSampleRows,
  error,
}: CollectionExplorerProps) {
  const searchParams = useSearchParams();
  const [favoritesOnly, setFavoritesOnly] = useState(
    () => searchParams.get("favorites") === "1"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [genreFilter, setGenreFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const Icon = CATEGORY_ICONS[category];

  const favoriteCount = useMemo(
    () => items.filter((item) => item.isFavorite).length,
    [items]
  );

  const statusOptions = useMemo(() => {
    const unique = Array.from(
      new Set(
        items
          .map((i) => i.status)
          .filter((s): s is NonNullable<typeof s> => Boolean(s))
      )
    );
    return unique.map((st) => ({
      value: st,
      label: STATUS_LABELS[st],
    }));
  }, [items]);

  const genreOptions = useMemo(() => {
    const unique = Array.from(new Set(items.flatMap((i) => i.genres))).sort();
    return unique.map((g) => ({ value: g, label: g }));
  }, [items]);

  const statusSummary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (!item.status) continue;
      const label = STATUS_LABELS[item.status];
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (favoritesOnly && !item.isFavorite) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (genreFilter !== "all" && !item.genres.includes(genreFilter))
        return false;

      if (q) {
        const characterNames =
          item.category === "anime" && item.characters
            ? item.characters.map((c) => c.name)
            : [];
        const haystack = [
          item.title,
          item.subtitle ?? "",
          item.category === "anime" ? "" : (item.description ?? ""),
          getCreatorLabel(item),
          item.relatedAnime?.title ?? "",
          ...item.genres,
          ...item.moodTags,
          ...characterNames,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.personalRating - a.personalRating;
        case "year":
          return (b.releaseYear ?? 0) - (a.releaseYear ?? 0);
        case "alpha":
          return a.title.localeCompare(b.title);
        case "recent":
        default:
          return b.dateAdded.localeCompare(a.dateAdded);
      }
    });
  }, [items, favoritesOnly, searchQuery, statusFilter, genreFilter, sortBy]);

  const hasActiveFilters =
    favoritesOnly ||
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    genreFilter !== "all";

  const clearFilters = () => {
    setFavoritesOnly(false);
    setSearchQuery("");
    setStatusFilter("all");
    setGenreFilter("all");
  };

  const filterConfigs: FilterSelectOption[] = [
    ...(statusOptions.length > 0
      ? [
          {
            id: `${category}-status-filter`,
            label: "Status",
            value: statusFilter,
            options: statusOptions,
            onChange: setStatusFilter,
          },
        ]
      : []),
    ...(genreOptions.length > 0
      ? [
          {
            id: `${category}-genre-filter`,
            label: "Genre",
            value: genreFilter,
            options: genreOptions,
            onChange: setGenreFilter,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Distinctive Category Header with Top-Right Favorites Toggle */}
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#EC4899]/15 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6]/35 to-[#EC4899]/25 border border-[#C084FC]/30 text-[#F5F3FF]">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Collection" tone="nebula" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
                {title}
              </h1>
              <p className="mt-1 text-sm sm:text-base font-medium text-[#C084FC]">
                {subtitle}
              </p>
            </div>

            <p className="text-sm text-[#B7AED4] leading-relaxed">
              {description}
            </p>
          </div>

          {/* Top-right Controls: Favorites Toggle + Count & Status Summary */}
          <div className="flex flex-col sm:items-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                  favoritesOnly
                    ? "border-[#EC4899]/70 bg-gradient-to-r from-[#EC4899]/85 to-[#8B5CF6]/85 text-[#F5F3FF] shadow-[0_0_24px_-4px_rgba(236,72,153,0.65)]"
                    : "border-[#EC4899]/35 bg-[#090714]/75 text-[#F9A8D4] hover:border-[#EC4899]/65 hover:bg-[#EC4899]/16"
                )}
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    favoritesOnly ? "fill-current text-[#F5F3FF]" : "text-[#EC4899]"
                  )}
                  aria-hidden
                />
                <span>Favorites</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 font-mono-tabular text-[11px]",
                    favoritesOnly
                      ? "bg-[#090714]/40 text-[#F5F3FF]"
                      : "bg-[#EC4899]/16 text-[#F9A8D4]"
                  )}
                >
                  {favoriteCount}
                </span>
              </button>

              {favoritesOnly && (
                <button
                  type="button"
                  onClick={() => setFavoritesOnly(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/30 bg-[#17102C]/85 px-3.5 py-2.5 text-xs font-medium text-[#F5F3FF] hover:border-[#C084FC]/60 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                  <span>Show All ({items.length})</span>
                </button>
              )}
            </div>

            <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2 flex items-baseline gap-2">
              <span className="font-display font-mono-tabular text-xl font-bold text-[#F5F3FF]">
                {favoritesOnly ? favoriteCount : items.length}
              </span>
              <span className="text-xs text-[#8278A8]">
                {favoritesOnly
                  ? `favourite ${favoriteCount === 1 ? "entry" : "entries"}`
                  : `${source === "sample" || hasSampleRows ? "sample " : ""}${
                      items.length === 1 ? "entry" : "entries"
                    }`}
              </span>
            </div>

            {statusSummary.length > 0 && !favoritesOnly && (
              <div className="flex flex-wrap gap-1.5 sm:justify-end">
                {statusSummary.map(([label, count]) => (
                  <span
                    key={label}
                    className="rounded-full border border-[#C084FC]/16 bg-[#090714]/60 px-2.5 py-0.5 text-[11px] text-[#B7AED4]"
                  >
                    <span className="font-mono-tabular text-[#F5F3FF] font-medium">
                      {count}
                    </span>{" "}
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </CosmicCard>

      {/* Active Favorites Banner for effortless return to full collection */}
      {favoritesOnly && items.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EC4899]/30 bg-[#EC4899]/10 px-4 py-3 text-xs sm:text-sm text-[#F5F3FF]"
        >
          <span className="inline-flex items-center gap-2">
            <Heart className="h-4 w-4 fill-current text-[#EC4899]" aria-hidden />
            <span>
              Showing <strong>Favorites only</strong> inside {title} ({favoriteCount}{" "}
              of {items.length})
            </span>
          </span>
          <button
            type="button"
            onClick={() => setFavoritesOnly(false)}
            className="text-xs font-semibold text-[#C084FC] hover:text-[#F5F3FF] underline underline-offset-4 cursor-pointer"
          >
            Return to full {title}
          </button>
        </div>
      )}

      {/* Results or DB State */}
      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : items.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title={`No items added to ${title} yet`}
          showHomeLink
        />
      ) : (
        <>
          <CollectionToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder={`Search ${title.toLowerCase()} by title, genre, or mood...`}
            filters={filterConfigs}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            resultCount={filteredItems.length}
            totalCount={items.length}
          />

          {filteredItems.length === 0 ? (
            favoritesOnly &&
            searchQuery.trim() === "" &&
            statusFilter === "all" &&
            genreFilter === "all" ? (
              <CosmicCard className="p-10 text-center space-y-4">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EC4899]/16 border border-[#EC4899]/35 text-[#EC4899]">
                  <Heart className="h-5 w-5" aria-hidden />
                </span>
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
                    No favorites marked in {title} yet
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8278A8] max-w-md mx-auto">
                    Entries starred as Favorites in the owner library appear here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFavoritesOnly(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C084FC]/30 bg-[#522B91]/45 px-4 py-2 text-xs sm:text-sm font-medium text-[#F5F3FF] hover:bg-[#522B91]/70 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  <span>View Full {title}</span>
                </button>
              </CosmicCard>
            ) : (
              <EmptyFilterState onReset={clearFilters} />
            )
          ) : viewMode === "grid" ? (
            <CollectionGrid items={filteredItems} />
          ) : (
            <CollectionList items={filteredItems} />
          )}
        </>
      )}
    </div>
  );
}
