"use client";

import React, { useMemo, useState } from "react";
import { Heart, Sparkles } from "lucide-react";
import { EntertainmentItem, MediaCategory } from "@/types/universe";
import { CATEGORY_LABELS } from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MediaPosterCard } from "@/components/home/MediaPosterCard";
import { cn } from "@/lib/cn";

export function FavoritesExplorer({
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
  const [selectedCategory, setSelectedCategory] = useState<"all" | MediaCategory>("all");

  const categoriesWithFavorites = useMemo(() => {
    const order: MediaCategory[] = [
      "gaming",
      "anime",
      "manga-books",
      "movies",
      "dramas-series",
      "music",
    ];
    return order.filter((cat) => items.some((item) => item.category === cat));
  }, [items]);

  const visibleGroups = useMemo(() => {
    const cats =
      selectedCategory === "all"
        ? categoriesWithFavorites
        : categoriesWithFavorites.filter((cat) => cat === selectedCategory);

    return cats.map((cat) => ({
      category: cat,
      label: CATEGORY_LABELS[cat],
      items: items.filter((item) => item.category === cat),
    }));
  }, [categoriesWithFavorites, items, selectedCategory]);

  return (
    <div className="space-y-8 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#EC4899]/20 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EC4899]/20 border border-[#EC4899]/40 text-[#EC4899]">
                <Heart className="h-4 w-4 fill-current" aria-hidden />
              </span>
              <StatusBadge label="Hall of Fame" tone="supernova" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
              Favorites &amp; Hall of Fame
            </h1>
            <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
              Curated sample masterpieces across every medium—organized by
              category with direct jumps to each universe pillar.
            </p>
          </div>

          <div className="rounded-xl bg-[#090714]/70 border border-[#EC4899]/25 px-4 py-2.5 flex items-baseline gap-2 shrink-0">
            <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
              {items.length}
            </span>
            <span className="text-xs text-[#B7AED4]">
              {source === "sample" || hasSampleRows ? "starred sample entries" : "starred entries"}
            </span>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : items.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No favorite items added yet"
          description="Favorite entries from any collection will appear here once starred."
          showHomeLink
        />
      ) : (
        <>
          {/* Category Jump / Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter favorites by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                selectedCategory === "all"
                  ? "border-[#EC4899]/45 bg-gradient-to-r from-[#522B91]/60 to-[#EC4899]/25 text-[#F5F3FF]"
                  : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
              )}
            >
              All Categories ({items.length})
            </button>

            {categoriesWithFavorites.map((cat) => {
              const count = items.filter((i) => i.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                    selectedCategory === cat
                      ? "border-[#C084FC]/45 bg-[#522B91]/55 text-[#F5F3FF]"
                      : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
                  )}
                >
                  {CATEGORY_LABELS[cat]} ({count})
                </button>
              );
            })}
          </div>

          {/* Grouped Favorites */}
          <div className="space-y-10">
            {visibleGroups.map((group) => (
              <section
                key={group.category}
                id={`favorites-${group.category}`}
                aria-label={`${group.label} favorites`}
                className="space-y-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#C084FC]/14 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#EC4899]" aria-hidden />
                    <h2 className="font-display text-xl font-semibold text-[#F5F3FF]">
                      {group.label}
                    </h2>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#8278A8]">
                    {group.items.length}{" "}
                    {group.items.length === 1 ? "favorite" : "favorites"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {group.items.map((item) => (
                    <MediaPosterCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
