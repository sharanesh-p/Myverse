"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, NotebookPen, RotateCcw } from "lucide-react";
import { DiaryEntry, EntertainmentItem } from "@/types/universe";
import { getCategoryLabel } from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyFilterState } from "@/components/collections/EmptyFilterState";
import { cn } from "@/lib/cn";

export function DiaryExplorer({
  entries,
  itemsById,
  source,
  hasSampleRows,
  error,
}: {
  entries: DiaryEntry[];
  itemsById: Record<string, EntertainmentItem>;
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}) {
  const [selectedMood, setSelectedMood] = useState<string>("all");

  const moods = useMemo(
    () => Array.from(new Set(entries.map((e) => e.mood))),
    [entries]
  );

  const visibleEntries = useMemo(() => {
    if (selectedMood === "all") return entries;
    return entries.filter((e) => e.mood === selectedMood);
  }, [entries, selectedMood]);

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#EC4899]/18 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#522B91]/45 border border-[#C084FC]/30 text-[#EC4899]">
                <NotebookPen className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Memory Journal" tone="nebula" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
              My Diary
            </h1>
            <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
              Dated reflections capturing midnight screenings, favorite boss
              arenas, and albums that anchored a season.
            </p>
          </div>

          <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2.5 flex items-baseline gap-2 shrink-0">
            <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
              {entries.length}
            </span>
            <span className="text-xs text-[#8278A8]">
              {source === "sample" || hasSampleRows ? "sample notes" : "journal notes"}
            </span>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : entries.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No diary entries logged yet"
          description="Late-night memories and personal reflections will appear here once added."
          showHomeLink
        />
      ) : (
        <>
          {/* Mood Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter diary by mood"
            >
              <button
                type="button"
                onClick={() => setSelectedMood("all")}
                aria-pressed={selectedMood === "all"}
                className={cn(
                  "rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  selectedMood === "all"
                    ? "border-[#C084FC]/45 bg-[#522B91]/55 text-[#F5F3FF]"
                    : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
                )}
              >
                All Moods ({entries.length})
              </button>

              {moods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setSelectedMood(mood)}
                  aria-pressed={selectedMood === mood}
                  className={cn(
                    "rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    selectedMood === mood
                      ? "border-[#EC4899]/45 bg-[#EC4899]/18 text-[#F5F3FF]"
                      : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
                  )}
                >
                  {mood}
                </button>
              ))}
            </div>

            {selectedMood !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedMood("all")}
                className="inline-flex items-center gap-1.5 text-xs text-[#C084FC] hover:text-[#F5F3FF] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                <span>Reset mood</span>
              </button>
            )}
          </div>

          {visibleEntries.length === 0 ? (
            <EmptyFilterState onReset={() => setSelectedMood("all")} />
          ) : (
            <div className="space-y-5">
              {visibleEntries.map((entry) => {
                const relatedItem = entry.relatedItemId
                  ? itemsById[entry.relatedItemId]
                  : undefined;

                return (
                  <CosmicCard key={entry.id} className="p-5 sm:p-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#C084FC]">
                          <Calendar className="h-3.5 w-3.5" aria-hidden />
                          {entry.date}
                        </span>
                        <StatusBadge label={entry.mood} tone="nebula" />
                        {entry.relatedCategory && (
                          <StatusBadge
                            label={getCategoryLabel(entry.relatedCategory)}
                            tone="neutral"
                          />
                        )}
                      </div>
                      {entry.isSampleData && (
                        <StatusBadge label="Sample Note" tone="sample" />
                      )}
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F3FF]">
                      {entry.title}
                    </h2>

                    <p className="text-sm sm:text-base text-[#F5F3FF]/90 leading-relaxed">
                      {entry.excerpt}
                    </p>

                    {entry.reflection && (
                      <p className="text-sm text-[#B7AED4] leading-relaxed border-l-2 border-[#8B5CF6]/45 pl-4">
                        {entry.reflection}
                      </p>
                    )}

                    {relatedItem && (
                      <Link
                        href={`/item/${relatedItem.slug}`}
                        className="group mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#C084FC]/16 bg-[#090714]/65 p-3 hover:border-[#C084FC]/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-14 w-11 shrink-0 rounded-lg overflow-hidden border border-[#C084FC]/20">
                            <Image
                              src={relatedItem.coverImage}
                              alt={`${relatedItem.title} artwork`}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.16em] text-[#8278A8]">
                              Linked Memory
                            </p>
                            <p className="text-sm font-medium text-[#F5F3FF] group-hover:text-[#C084FC] truncate transition-colors">
                              {relatedItem.title}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 text-[#8278A8] group-hover:text-[#EC4899] shrink-0 transition-colors"
                          aria-hidden
                        />
                      </Link>
                    )}
                  </CosmicCard>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
