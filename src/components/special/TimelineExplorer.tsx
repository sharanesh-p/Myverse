"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { ActiveMediaCategory, EntertainmentItem } from "@/types/universe";
import {
  ACTIVE_CATEGORIES,
  getCategoryLabel,
} from "@/lib/universeFormatters";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { cn } from "@/lib/cn";

function getTimelineAnchorDate(item: EntertainmentItem): {
  date: string;
  eventLabel: string;
} {
  if (item.completionDate) {
    return { date: item.completionDate, eventLabel: "Completed" };
  }
  if (item.startDate) {
    return { date: item.startDate, eventLabel: "Started" };
  }
  return { date: item.dateAdded, eventLabel: "Logged" };
}

function formatMonthGroup(isoDate: string): string {
  const [year, month] = isoDate.split("-");
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const idx = Number(month) - 1;
  return `${monthNames[idx] ?? month} ${year}`;
}

export function TimelineExplorer({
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

  const visibleItems = useMemo(() => {
    if (categoryFilter === "all") return items;
    return items.filter((item) => item.category === categoryFilter);
  }, [items, categoryFilter]);

  const groupedByMonth = useMemo(() => {
    const groups: { monthLabel: string; entries: EntertainmentItem[] }[] = [];
    for (const item of visibleItems) {
      const { date } = getTimelineAnchorDate(item);
      const label = formatMonthGroup(date);
      const existing = groups.find((g) => g.monthLabel === label);
      if (existing) {
        existing.entries.push(item);
      } else {
        groups.push({ monthLabel: label, entries: [item] });
      }
    }
    return groups;
  }, [visibleItems]);

  return (
    <div className="space-y-8 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#522B91]/45 border border-[#C084FC]/30 text-[#C084FC]">
                <Clock className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Chronology" tone="nebula" />
              {(source === "sample" || hasSampleRows) && (
                <StatusBadge
                  label={source === "sample" ? "Sample Preview" : "Sample Seed"}
                  tone="sample"
                />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
              My Timeline
            </h1>
            <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
              A chronological constellation tracing when sample stories were
              started, completed, and remembered across time.
            </p>
          </div>

          <div className="rounded-xl bg-[#090714]/70 border border-[#C084FC]/20 px-4 py-2.5 flex items-baseline gap-2 shrink-0">
            <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
              {visibleItems.length}
            </span>
            <span className="text-xs text-[#8278A8]">chronicle milestones</span>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : items.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No timeline milestones logged yet"
          description="Entries with start, completion, or added dates will populate your chronological constellation."
          showHomeLink
        />
      ) : (
        <>
          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={cn(
                "rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                categoryFilter === "all"
                  ? "border-[#C084FC]/45 bg-[#522B91]/55 text-[#F5F3FF]"
                  : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
              )}
            >
              All Mediums
            </button>

            {ACTIVE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  categoryFilter === cat
                    ? "border-[#EC4899]/45 bg-[#EC4899]/18 text-[#F5F3FF]"
                    : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
                )}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          {/* Vertical Timeline */}
          <div className="space-y-10">
            {groupedByMonth.map((group) => (
              <section key={group.monthLabel} className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#C084FC]/30 bg-[#17102C] px-4 py-1.5 font-display text-sm font-semibold text-[#F5F3FF]">
                    <Calendar className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
                    {group.monthLabel}
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-[#C084FC]/30 to-transparent" />
                </div>

                <div className="relative pl-6 sm:pl-8 space-y-4 before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[#EC4899]/60 before:via-[#8B5CF6]/40 before:to-transparent">
                  {group.entries.map((item) => {
                    const { date, eventLabel } = getTimelineAnchorDate(item);
                    return (
                      <div key={item.id} className="relative">
                        <span
                          className="absolute -left-[19px] sm:-left-[23px] top-6 h-3 w-3 rounded-full bg-[#EC4899] ring-4 ring-[#090714] shadow-[0_0_12px_#EC4899]"
                          aria-hidden
                        />

                        <Link href={`/item/${item.slug}`} className="group block">
                          <CosmicCard
                            interactive
                            className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                          >
                            <div className="relative h-24 w-18 shrink-0 rounded-xl overflow-hidden border border-[#C084FC]/20 bg-[#090714]">
                              <Image
                                src={item.coverImage}
                                alt={`${item.title} artwork`}
                                fill
                                sizes="72px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>

                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono-tabular text-xs text-[#C084FC]">
                                    {eventLabel} · {date}
                                  </span>
                                  <StatusBadge
                                    label={getCategoryLabel(item.category)}
                                    tone="neutral"
                                  />
                                  {item.status && (
                                    <MediaStatusBadge status={item.status} />
                                  )}
                                </div>
                                {item.personalRating > 0 && (
                                  <RatingDisplay
                                    rating={item.personalRating}
                                    compact
                                  />
                                )}
                              </div>

                              <h3 className="font-display text-base sm:text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors">
                                {item.title}
                              </h3>

                              {item.category !== "anime" &&
                                (item.personalReview ?? item.description) && (
                                  <p className="text-xs sm:text-sm text-[#B7AED4] line-clamp-2">
                                    {item.personalReview ?? item.description}
                                  </p>
                                )}
                            </div>

                            <ArrowRight
                              className="hidden sm:block h-4 w-4 text-[#8278A8] group-hover:text-[#EC4899] shrink-0 transition-colors"
                              aria-hidden
                            />
                          </CosmicCard>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
