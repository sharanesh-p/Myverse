"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Film,
  Gamepad2,
  Music2,
  Sparkles,
  Tv,
} from "lucide-react";
import { EntertainmentItem, MediaCategory } from "@/types/universe";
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

interface CollectionExplorerProps {
  category: MediaCategory;
  title: string;
  subtitle: string;
  description: string;
  items: EntertainmentItem[];
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}

const CATEGORY_ICONS: Record<
  MediaCategory,
  React.ComponentType<{ className?: string }>
> = {
  gaming: Gamepad2,
  anime: Sparkles,
  "manga-books": BookOpen,
  movies: Film,
  "dramas-series": Tv,
  music: Music2,
};

function getSpecificFilterLabel(category: MediaCategory): string {
  switch (category) {
    case "gaming":
      return "Platform";
    case "anime":
      return "Year";
    case "manga-books":
      return "Format";
    case "movies":
      return "Year";
    case "dramas-series":
      return "Origin";
    case "music":
      return "Release Type";
  }
}

function getSpecificFilterValue(item: EntertainmentItem): string {
  switch (item.metadata.kind) {
    case "gaming":
      return item.metadata.platform;
    case "anime":
      return String(item.releaseYear);
    case "manga-books":
      return item.metadata.format;
    case "movies":
      return String(item.metadata.releaseYear);
    case "dramas-series":
      return item.metadata.origin;
    case "music":
      return item.metadata.releaseType;
  }
}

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
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [genreFilter, setGenreFilter] = useState("all");
  const [specificFilter, setSpecificFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const Icon = CATEGORY_ICONS[category];
  const specificLabel = getSpecificFilterLabel(category);

  const statusOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.status)));
    return unique.map((st) => ({
      value: st,
      label: STATUS_LABELS[st],
    }));
  }, [items]);

  const genreOptions = useMemo(() => {
    const unique = Array.from(new Set(items.flatMap((i) => i.genres))).sort();
    return unique.map((g) => ({ value: g, label: g }));
  }, [items]);

  const specificOptions = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((i) => getSpecificFilterValue(i)))
    ).sort();
    return unique.map((val) => ({ value: val, label: val }));
  }, [items]);

  const statusSummary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const label = STATUS_LABELS[item.status];
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (genreFilter !== "all" && !item.genres.includes(genreFilter))
        return false;
      if (
        specificFilter !== "all" &&
        getSpecificFilterValue(item) !== specificFilter
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.subtitle ?? "",
          item.description,
          getCreatorLabel(item),
          ...item.genres,
          ...item.moodTags,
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
          return b.releaseYear - a.releaseYear;
        case "alpha":
          return a.title.localeCompare(b.title);
        case "recent":
        default:
          return b.dateAdded.localeCompare(a.dateAdded);
      }
    });
  }, [items, searchQuery, statusFilter, genreFilter, specificFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    genreFilter !== "all" ||
    specificFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setGenreFilter("all");
    setSpecificFilter("all");
  };

  const filterConfigs: FilterSelectOption[] = [
    {
      id: `${category}-specific-filter`,
      label: specificLabel,
      value: specificFilter,
      options: specificOptions,
      onChange: setSpecificFilter,
    },
    {
      id: `${category}-status-filter`,
      label: "Status",
      value: statusFilter,
      options: statusOptions,
      onChange: setStatusFilter,
    },
    {
      id: `${category}-genre-filter`,
      label: "Genre",
      value: genreFilter,
      options: genreOptions,
      onChange: setGenreFilter,
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Distinctive Category Header */}
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#EC4899]/15 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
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

          {/* Total count & status summary */}
          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2.5 flex items-baseline gap-2">
              <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
                {items.length}
              </span>
              <span className="text-xs text-[#8278A8]">
                {source === "sample" || hasSampleRows ? "sample " : ""}
                {items.length === 1 ? "entry" : "entries"}
              </span>
            </div>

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
          </div>
        </div>
      </CosmicCard>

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
            searchPlaceholder={`Search ${title.toLowerCase()} by title, creator, genre, or mood...`}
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
            <EmptyFilterState onReset={clearFilters} />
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
