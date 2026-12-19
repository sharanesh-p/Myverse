"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  MessageSquareQuote,
  RotateCcw,
  Search,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { CharacterUniverseEntry, RelatedAnimeSummary } from "@/types/universe";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyFilterState } from "@/components/collections/EmptyFilterState";

function GlobalCharacterCard({
  entry,
  expanded,
  onToggle,
}: {
  entry: CharacterUniverseEntry;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { character, anime } = entry;
  const quoteCount = character.quotes.length;

  return (
    <CosmicCard
      interactive
      className="overflow-hidden flex flex-col justify-between h-full"
    >
      {/* Interactive Character Surface (click reveals quotes) */}
      <div className="flex-1 flex flex-col">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="text-left w-full flex-1 flex flex-col cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#090714]">
            {character.imageUrl ? (
              <Image
                src={character.imageUrl}
                alt={`${character.name} character portrait`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#17102C] via-[#090714] to-[#522B91]/40 text-[#C084FC]">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C084FC]/25 bg-[#090714]/75">
                  <User className="h-8 w-8" aria-hidden />
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#8278A8]">
                  Character Portrait
                </span>
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090714] via-[#090714]/25 to-transparent"
              aria-hidden
            />

            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <StatusBadge label={anime.title} tone="nebula" />
              {quoteCount > 0 && (
                <StatusBadge
                  label={`${quoteCount} ${quoteCount === 1 ? "Quote" : "Quotes"}`}
                  tone="supernova"
                />
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-2.5 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors">
                {character.name}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C084FC] shrink-0">
                <span>{expanded ? "Hide" : "Quotes"}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    expanded ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </span>
            </div>

            {expanded ? (
              quoteCount > 0 ? (
                <div className="space-y-2 pt-1.5">
                  {character.quotes.map((quote) => (
                    <blockquote
                      key={quote.id}
                      className="rounded-xl border border-[#C084FC]/18 bg-[#090714]/80 px-3.5 py-2.5 text-xs sm:text-sm italic text-[#F5F3FF]/90 leading-relaxed"
                    >
                      &ldquo;{quote.quoteText}&rdquo;
                    </blockquote>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-[#C084FC]/18 bg-[#090714]/55 px-3 py-2.5 text-xs text-[#8278A8]">
                  No quotes have been saved for {character.name} yet.
                </p>
              )
            ) : (
              <p className="inline-flex items-center gap-1.5 text-xs text-[#8278A8]">
                <MessageSquareQuote
                  className="h-3.5 w-3.5 text-[#EC4899]"
                  aria-hidden
                />
                <span>
                  {quoteCount > 0
                    ? `Click character to reveal ${quoteCount} saved ${
                        quoteCount === 1 ? "quote" : "quotes"
                      }`
                    : "Click character card to inspect"}
                </span>
              </p>
            )}
          </div>
        </button>
      </div>

      {/* Associated Anime Detail Page Link */}
      <Link
        href={`/item/${anime.slug}`}
        className="group/anime flex items-center justify-between gap-3 border-t border-[#C084FC]/14 bg-[#090714]/65 px-4 py-3 hover:bg-[#17102C]/85 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative h-8 w-6 shrink-0 rounded overflow-hidden border border-[#C084FC]/25 bg-[#090714]">
            <Image
              src={anime.coverImage}
              alt={`${anime.title} poster`}
              fill
              sizes="24px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] uppercase tracking-[0.14em] text-[#8278A8]">
              Anime Series
            </span>
            <span className="block truncate text-xs font-medium text-[#C084FC] group-hover/anime:text-[#F5F3FF] transition-colors">
              {anime.title}
            </span>
          </div>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[#8278A8] group-hover/anime:text-[#EC4899] transition-colors"
          aria-hidden
        />
      </Link>
    </CosmicCard>
  );
}

export function CharacterUniverseExplorer({
  entries,
  animeOptions,
  totalQuotes,
  source,
  hasSampleRows,
  error,
}: {
  entries: CharacterUniverseEntry[];
  animeOptions: RelatedAnimeSummary[];
  totalQuotes: number;
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAnimeId, setSelectedAnimeId] = useState<string>("all");
  const [expandedCharacterIds, setExpandedCharacterIds] = useState<Set<string>>(
    () => new Set()
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (selectedAnimeId !== "all" && entry.anime.id !== selectedAnimeId) {
        return false;
      }
      if (q) {
        const hay = [
          entry.character.name,
          entry.anime.title,
          ...entry.character.quotes.map((quote) => quote.quoteText),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, selectedAnimeId, searchQuery]);

  const hasFilters =
    searchQuery.trim().length > 0 || selectedAnimeId !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedAnimeId("all");
  };

  const toggleCharacter = (characterId: string) => {
    setExpandedCharacterIds((prev) => {
      const next = new Set(prev);
      if (next.has(characterId)) {
        next.delete(characterId);
      } else {
        next.add(characterId);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Distinctive Cosmic Header */}
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#EC4899]/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#EC4899]/35 to-[#8B5CF6]/35 border border-[#C084FC]/30 text-[#F5F3FF]">
                <Users className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Constellation" tone="supernova" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
                Character Universe
              </h1>
              <p className="mt-1 text-sm sm:text-base font-medium text-[#C084FC]">
                Every favourite anime character &amp; memorable quote across the
                universe
              </p>
            </div>

            <p className="text-sm text-[#B7AED4] leading-relaxed">
              Automatically gathered across every anime in MyVerse regardless of
              watch status. Click any character card to reveal their saved
              quotes or jump straight to their anime world.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2.5 flex items-baseline gap-2">
              <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
                {entries.length}
              </span>
              <span className="text-xs text-[#8278A8]">
                {entries.length === 1 ? "character" : "characters"}
              </span>
            </div>
            <div className="rounded-xl bg-[#090714]/70 border border-[#EC4899]/20 px-4 py-2.5 flex items-baseline gap-2">
              <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
                {totalQuotes}
              </span>
              <span className="text-xs text-[#8278A8]">
                {totalQuotes === 1 ? "quote" : "quotes"}
              </span>
            </div>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : entries.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No favourite characters saved yet"
          description="Add favourite characters and quotes to any Anime entry in the owner library and they will gather here automatically."
          showHomeLink
        />
      ) : (
        <>
          {/* Search & Anime Filter Bar */}
          <CosmicCard className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C084FC]"
                  aria-hidden
                />
                <input
                  id="character-universe-search"
                  name="character-universe-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search characters, quotes, or anime titles..."
                  aria-label="Search Character Universe"
                  className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714]/75 py-2.5 pl-10 pr-9 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear character search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  id="character-anime-filter"
                  name="character-anime-filter"
                  value={selectedAnimeId}
                  onChange={(e) => setSelectedAnimeId(e.target.value)}
                  aria-label="Filter characters by anime"
                  className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2.5 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none cursor-pointer"
                >
                  <option value="all">
                    Anime: All ({animeOptions.length})
                  </option>
                  {animeOptions.map((anime) => (
                    <option key={anime.id} value={anime.id}>
                      {anime.title}
                    </option>
                  ))}
                </select>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-2.5 text-xs font-medium text-[#F9A8D4] hover:bg-[#EC4899]/24 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    <span>Clear Filters</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#8278A8] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                <span>
                  Showing {filteredEntries.length} of {entries.length} characters
                  across {animeOptions.length}{" "}
                  {animeOptions.length === 1 ? "anime" : "anime"}
                </span>
              </span>
            </div>
          </CosmicCard>

          {filteredEntries.length === 0 ? (
            <EmptyFilterState onReset={clearFilters} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEntries.map((entry) => (
                <GlobalCharacterCard
                  key={entry.character.id}
                  entry={entry}
                  expanded={expandedCharacterIds.has(entry.character.id)}
                  onToggle={() => toggleCharacter(entry.character.id)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
