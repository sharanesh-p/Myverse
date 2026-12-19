"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  MessageSquareQuote,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { ActiveMediaCategory, EntertainmentItem } from "@/types/universe";
import {
  ACTIVE_CATEGORIES,
  getCategoryLabel,
  getCreatorLabel,
} from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { EmptyFilterState } from "@/components/collections/EmptyFilterState";

export function ReviewsExplorer({
  items,
  source,
  hasSampleRows,
  error,
}: {
  items: EntertainmentItem[];
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | ActiveMediaCategory
  >("all");
  const [sortBy, setSortBy] = useState<"newest" | "highest">("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = [
          item.title,
          item.personalReview ?? "",
          getCreatorLabel(item),
          ...item.genres,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "highest") {
        return b.personalRating - a.personalRating;
      }
      return (b.reviewDate ?? b.dateAdded).localeCompare(
        a.reviewDate ?? a.dateAdded
      );
    });
  }, [items, query, categoryFilter, sortBy]);

  const hasFilters = query.trim().length > 0 || categoryFilter !== "all";
  const reset = () => {
    setQuery("");
    setCategoryFilter("all");
  };

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#522B91]/45 border border-[#C084FC]/30 text-[#C084FC]">
                <MessageSquareQuote className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Reviews Archive" tone="nebula" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
              Personal Reviews
            </h1>
            <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
              Reflections, ratings, and lasting impressions across games, anime,
              books, cinema, series, and soundtracks.
            </p>
          </div>

          <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2.5 flex items-baseline gap-2 shrink-0">
            <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
              {items.length}
            </span>
            <span className="text-xs text-[#8278A8]">
              {source === "sample" || hasSampleRows ? "sample reviews" : "reviews"}
            </span>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : items.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No reviews logged yet"
          description="Personal reviews attached to your entertainment entries will appear here."
          showHomeLink
        />
      ) : (
        <>
          {/* Filter Bar */}
          <CosmicCard className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C084FC]"
                aria-hidden
              />
              <input
                id="reviews-search-input"
                name="reviews-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reviews by title, quote, creator, or genre..."
                aria-label="Search personal reviews"
                className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714]/75 py-2.5 pl-10 pr-9 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                id="reviews-category-filter"
                name="reviews-category-filter"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as "all" | ActiveMediaCategory)
                }
                aria-label="Filter reviews by category"
                className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none cursor-pointer"
              >
                <option value="all">Category: All</option>
                {ACTIVE_CATEGORIES.filter((cat) => cat !== "anime").map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {getCategoryLabel(cat)}
                    </option>
                  )
                )}
              </select>

              <select
                id="reviews-sort-select"
                name="reviews-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "newest" | "highest")}
                aria-label="Sort reviews"
                className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest Reviews</option>
                <option value="highest">Highest Rated</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-2 text-xs font-medium text-[#F9A8D4] hover:bg-[#EC4899]/24 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </CosmicCard>

          {/* Review List */}
          {filtered.length === 0 ? (
            <EmptyFilterState onReset={reset} />
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => (
                <Link key={item.id} href={`/item/${item.slug}`} className="group block">
                  <CosmicCard
                    interactive
                    className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start"
                  >
                    <div className="relative h-32 w-24 shrink-0 rounded-xl overflow-hidden border border-[#C084FC]/20 bg-[#090714]">
                      <Image
                        src={item.coverImage}
                        alt={`${item.title} artwork`}
                        fill
                        sizes="96px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge
                            label={getCategoryLabel(item.category)}
                            tone="nebula"
                          />
                          {item.status && <MediaStatusBadge status={item.status} />}
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-xs text-[#8278A8]">
                            <Calendar className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                            {item.reviewDate ?? item.dateAdded}
                          </span>
                        </div>

                        {item.personalRating > 0 && (
                          <RatingDisplay rating={item.personalRating} />
                        )}
                      </div>

                      <div>
                        <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors">
                          {item.title}
                        </h2>
                        <p className="text-xs text-[#8278A8]">
                          {[getCreatorLabel(item), item.releaseYear ? String(item.releaseYear) : ""]
                            .filter(Boolean)
                            .join(" · ") || getCategoryLabel(item.category)}
                        </p>
                      </div>

                      <p className="text-sm text-[#B7AED4] leading-relaxed">
                        &ldquo;{item.personalReview}&rdquo;
                      </p>

                      <div className="flex items-center justify-between pt-1 text-xs font-medium text-[#C084FC]">
                        <span>Inspect item &amp; full metadata</span>
                        <ArrowRight
                          className="h-4 w-4 group-hover:translate-x-0.5 transition-transform"
                          aria-hidden
                        />
                      </div>
                    </div>
                  </CosmicCard>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
