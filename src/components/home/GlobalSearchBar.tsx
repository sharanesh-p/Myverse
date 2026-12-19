"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import { filterItemsByQuery } from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";

const QUICK_TAGS = ["Sci-Fi", "Anime", "Dreamy", "Tactical RPG", "OST"];

export function GlobalSearchBar({
  items,
  source,
  hasSampleRows,
}: {
  items: EntertainmentItem[];
  source: DataSourceMode;
  hasSampleRows: boolean;
}) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return filterItemsByQuery(items, query);
  }, [items, query]);

  const showSampleBadge = source === "sample" || hasSampleRows;

  return (
    <CosmicCard className="p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C084FC]">
            Global Search
          </span>
          {showSampleBadge && (
            <StatusBadge
              label={source === "sample" ? "Sample Index" : "Sample Seed"}
              tone="sample"
            />
          )}
        </div>

        <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
          Locate any world, mood, or genre
        </h2>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C084FC]"
            aria-hidden
          />
          <input
            id="home-universe-search"
            name="home-universe-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter items by title, genre, or mood..."
            aria-label="Quick search across universe"
            className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/75 py-2.5 pl-10 pr-9 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Quick filter chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="rounded-lg border border-[#C084FC]/16 bg-[#090714]/60 px-2.5 py-1 text-[11px] text-[#B7AED4] hover:border-[#C084FC]/40 hover:text-[#F5F3FF] transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Live results preview */}
      {query.trim() ? (
        <div className="space-y-2 pt-2 border-t border-[#C084FC]/14 max-h-48 overflow-y-auto">
          {source === "error" ? (
            <p className="text-xs text-[#F9A8D4] py-2">
              Unable to query database right now.
            </p>
          ) : results.length === 0 ? (
            <p className="text-xs text-[#8278A8] py-2">
              No entries match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/item/${item.slug}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-[#090714]/65 border border-[#C084FC]/12 px-3 py-2 hover:border-[#C084FC]/35 transition-colors"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="truncate text-xs font-medium text-[#F5F3FF]">
                    {item.title}
                  </span>
                  {item.status && <MediaStatusBadge status={item.status} />}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.personalRating > 0 && (
                    <RatingDisplay rating={item.personalRating} compact />
                  )}
                  <ArrowRight className="h-3.5 w-3.5 text-[#8278A8]" aria-hidden />
                </div>
              </Link>
            ))
          )}
        </div>
      ) : (
        <p className="text-xs text-[#8278A8]">
          Tip: Press{" "}
          <kbd className="rounded bg-[#25213B] px-1.5 py-0.5 text-[10px] text-[#C084FC]">
            ⌘K
          </kbd>{" "}
          anywhere to launch the full command search palette.
        </p>
      )}
    </CosmicCard>
  );
}
