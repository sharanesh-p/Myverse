import React from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Flame,
  Heart,
  Layers,
} from "lucide-react";
import {
  CategoryStatSummary,
  StatusStatSummary,
  UniverseStats,
} from "@/types/universe";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function StatisticsDashboard({
  stats,
  categories,
  statuses,
  source,
  hasSampleRows,
  error,
}: {
  stats: UniverseStats;
  categories: CategoryStatSummary[];
  statuses: StatusStatSummary[];
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}) {
  const isSample = source === "sample" || hasSampleRows;
  const maxCategoryTotal = Math.max(1, ...categories.map((c) => c.total));
  const totalStatusCount = Math.max(
    1,
    statuses.reduce((sum, s) => sum + s.count, 0)
  );

  const summaryCards = [
    {
      label: isSample ? "Total Sample Entries" : "Total Entries",
      value: stats.totalEntries,
      hint: "Across 7 media categories",
      icon: Layers,
      accent: "text-[#C084FC]",
    },
    {
      label: "Currently Active",
      value: stats.currentlyActiveCount,
      hint: "Playing, watching, reading & listening",
      icon: Flame,
      accent: "text-[#EC4899]",
    },
    {
      label: "Completed Works",
      value: stats.completedCount,
      hint: `${stats.plannedCount} planned in wishlist`,
      icon: CheckCircle2,
      accent: "text-[#8B5CF6]",
    },
    {
      label: isSample ? "Sample Avg Rating" : "Average Rating",
      value: stats.averageRating > 0 ? stats.averageRating.toFixed(1) : "—",
      hint: `${stats.favoritesCount} favorites · ${stats.diaryEntriesCount} diary notes`,
      icon: Award,
      accent: "text-[#EC4899]",
    },
  ];

  // SVG Ring segments for completion vs active vs planned
  const completedPct = Math.round(
    (stats.completedCount / Math.max(1, stats.totalEntries)) * 100
  );
  const activePct = Math.round(
    (stats.currentlyActiveCount / Math.max(1, stats.totalEntries)) * 100
  );
  const plannedPct = Math.max(0, 100 - completedPct - activePct);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const completedLen = (completedPct / 100) * circumference;
  const activeLen = (activePct / 100) * circumference;
  const plannedLen = (plannedPct / 100) * circumference;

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
                <BarChart3 className="h-4 w-4" aria-hidden />
              </span>
              <StatusBadge label="Telemetry" tone="nebula" />
              {isSample && (
                <StatusBadge
                  label={
                    source === "sample"
                      ? "Sample Preview Data"
                      : "Sample Seed Data"
                  }
                  tone="sample"
                />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
              Universe Statistics
            </h1>
            <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
              {isSample ? (
                <>
                  Dynamic counts, completion ratios, and category averages computed
                  directly from the sample dataset. These metrics represent{" "}
                  <strong className="text-[#F5F3FF] font-medium">
                    Sample Preview Data
                  </strong>{" "}
                  until replaced with your personal archive entries.
                </>
              ) : (
                "Live counts, completion ratios, and category averages computed directly from your Supabase archive."
              )}
            </p>
          </div>
        </div>
      </CosmicCard>

      {source === "error" ? (
        <DataStateNotice variant="error" description={error} showHomeLink />
      ) : stats.totalEntries === 0 ? (
        <DataStateNotice
          variant="empty"
          title="No statistics available yet"
          description="Your Supabase database is connected and waiting for your first entertainment entries."
          showHomeLink
        />
      ) : (
        <>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <CosmicCard key={card.label} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#B7AED4]">
                  {card.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#090714]/70 border border-[#C084FC]/16">
                  <Icon className={`h-4 w-4 ${card.accent}`} aria-hidden />
                </span>
              </div>
              <p className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
                {card.value}
              </p>
              <p className="text-[11px] text-[#8278A8]">{card.hint}</p>
            </CosmicCard>
          );
        })}
      </div>

      {/* Category Distribution + Completion Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <CosmicCard className="lg:col-span-7 p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
                  Entries by Category
                </h2>
                <p className="text-xs text-[#8278A8]">
                  {isSample
                    ? "Sample volume and average personal score per medium"
                    : "Volume and average personal score per medium"}
                </p>
              </div>
              {isSample && <StatusBadge label="Sample Preview" tone="sample" />}
            </div>

          <div className="space-y-4">
            {categories.map((cat) => {
              const widthPct = Math.round((cat.total / maxCategoryTotal) * 100);
              return (
                <Link
                  key={cat.category}
                  href={`/${cat.category}`}
                  className="block group space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors">
                      {cat.label}
                    </span>
                    <div className="flex items-center gap-3 font-mono-tabular text-xs">
                      <span className="text-[#8278A8]">
                        Avg{" "}
                        <span className="text-[#C084FC]">
                          {cat.averageRating > 0
                            ? cat.averageRating.toFixed(1)
                            : "—"}
                        </span>
                      </span>
                      <span className="font-semibold text-[#F5F3FF]">
                        {cat.total}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#090714]/80 border border-[#C084FC]/14 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#522B91] via-[#8B5CF6] to-[#EC4899] transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </CosmicCard>

        <CosmicCard className="lg:col-span-5 p-6 space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
                Status Breakdown
              </h2>
              <p className="text-xs text-[#8278A8]">
                {isSample
                  ? "Completed vs Active vs Planned sample ratio"
                  : "Completed vs Active vs Planned ratio"}
              </p>
            </div>
            {isSample && <StatusBadge label="Sample Data" tone="sample" />}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
            <div className="relative h-36 w-36 shrink-0">
              <svg
                viewBox="0 0 140 140"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label={`Completion breakdown: ${completedPct}% completed, ${activePct}% active, ${plannedPct}% planned`}
              >
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#25213B"
                  strokeWidth="14"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="14"
                  strokeDasharray={`${completedLen} ${circumference}`}
                  strokeDashoffset={0}
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="14"
                  strokeDasharray={`${activeLen} ${circumference}`}
                  strokeDashoffset={-completedLen}
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#C084FC"
                  strokeOpacity="0.45"
                  strokeWidth="14"
                  strokeDasharray={`${plannedLen} ${circumference}`}
                  strokeDashoffset={-(completedLen + activeLen)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display font-mono-tabular text-2xl font-bold text-[#F5F3FF]">
                  {stats.totalEntries}
                </span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#8278A8]">
                  Total
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {statuses.map((st) => {
                const pct = Math.round((st.count / totalStatusCount) * 100);
                return (
                  <div
                    key={st.status}
                    className="flex items-center justify-between text-xs rounded-lg bg-[#090714]/60 border border-[#C084FC]/12 px-3 py-2"
                  >
                    <span className="text-[#F5F3FF]">{st.label}</span>
                    <span className="font-mono-tabular text-[#C084FC]">
                      {st.count} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#EC4899]/22 bg-[#EC4899]/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#F9A8D4]">
              <Heart className="h-3.5 w-3.5 fill-current" aria-hidden />
              {isSample ? "Sample Favorites Share" : "Favorites Share"}
            </span>
            <span className="font-mono-tabular font-semibold text-[#F5F3FF]">
              {stats.favoritesCount} / {stats.totalEntries}
            </span>
          </div>
        </CosmicCard>
      </div>
        </>
      )}
    </div>
  );
}
