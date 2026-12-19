"use client";

import React, { useMemo, useState } from "react";
import { Bookmark, RotateCcw } from "lucide-react";
import {
  ActiveMediaCategory,
  EntertainmentItem,
  WishlistPriority,
} from "@/types/universe";
import {
  ACTIVE_CATEGORIES,
  getCategoryLabel,
} from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MediaPosterCard } from "@/components/home/MediaPosterCard";
import { EmptyFilterState } from "@/components/collections/EmptyFilterState";

const PRIORITIES: WishlistPriority[] = ["Next Up", "High", "Medium"];

export function WishlistExplorer({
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
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | ActiveMediaCategory
  >("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | WishlistPriority>("all");

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (priorityFilter !== "all" && item.wishlistPriority !== priorityFilter) {
        return false;
      }
      return true;
    });
  }, [items, categoryFilter, priorityFilter]);

  const hasFilters = categoryFilter !== "all" || priorityFilter !== "all";
  const reset = () => {
    setCategoryFilter("all");
    setPriorityFilter("all");
  };

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#C084FC]/18 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#522B91]/45 border border-[#C084FC]/30 text-[#C084FC]">
                <Bookmark className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Planned Horizon" tone="nebula" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
              Cosmic Wishlist
            </h1>
            <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
              Upcoming games, anime, books, films, and EPs waiting in orbit—
              filterable by category and personal priority.
            </p>
          </div>

          <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2.5 flex items-baseline gap-2 shrink-0">
            <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
              {items.length}
            </span>
            <span className="text-xs text-[#8278A8]">planned entries</span>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : items.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No wishlist entries added yet"
          description="Upcoming games, anime, cinema, books, and music marked as Planned will appear here."
          showHomeLink
        />
      ) : (
        <>
          {/* Filter Bar */}
          <CosmicCard className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                id="wishlist-category-filter"
                name="wishlist-category-filter"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as "all" | ActiveMediaCategory)
                }
                aria-label="Filter wishlist by category"
                className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none cursor-pointer"
              >
                <option value="all">Category: All</option>
                {ACTIVE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </option>
                ))}
              </select>

              <select
                id="wishlist-priority-filter"
                name="wishlist-priority-filter"
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as "all" | WishlistPriority)
                }
                aria-label="Filter wishlist by priority"
                className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none cursor-pointer"
              >
                <option value="all">Priority: All</option>
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-xs text-[#8278A8]">
                Showing {filtered.length} of {items.length}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-1.5 text-xs font-medium text-[#F9A8D4] hover:bg-[#EC4899]/24 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </CosmicCard>

          {filtered.length === 0 ? (
            <EmptyFilterState onReset={reset} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((item) => (
                <div key={item.id} className="space-y-2">
                  <MediaPosterCard item={item} />
                  {item.wishlistPriority && (
                    <div className="px-1 flex items-center justify-between text-[11px] text-[#8278A8]">
                      <span>{getCategoryLabel(item.category)}</span>
                      <span className="text-[#C084FC] font-medium">
                        Priority: {item.wishlistPriority}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
