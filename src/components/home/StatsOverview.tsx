import React from "react";
import { Award, CheckCircle2, Flame, Layers } from "lucide-react";
import { UniverseStats } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function StatsOverview({ stats }: { stats: UniverseStats }) {
  const isSample = stats.isSampleData;

  const cards = [
    {
      label: isSample ? "Sample Entries" : "Total Entries",
      value: stats.totalEntries.toString(),
      hint: "Across 6 categories",
      icon: Layers,
      accent: "text-[#C084FC]",
    },
    {
      label: "Currently Active",
      value: stats.currentlyActiveCount.toString(),
      hint: "Playing, watching & listening",
      icon: Flame,
      accent: "text-[#EC4899]",
    },
    {
      label: "Completed",
      value: stats.completedCount.toString(),
      hint: isSample ? "Sample finished works" : "Finished works",
      icon: CheckCircle2,
      accent: "text-[#8B5CF6]",
    },
    {
      label: isSample ? "Sample Avg Rating" : "Average Rating",
      value: stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)}` : "—",
      hint: "Out of 10.0 scale",
      icon: Award,
      accent: "text-[#EC4899]",
    },
  ];

  return (
    <section aria-labelledby="stats-heading" className="space-y-4">
      <SectionHeader
        eyebrow="Telemetry"
        title="Entertainment Statistics"
        description={
          isSample
            ? "Illustrative metrics derived solely from sample records—never real personal statistics."
            : "Live universe telemetry calculated directly from your archive."
        }
        href="/statistics"
        linkLabel="Statistics Overview"
        isSample={isSample}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <CosmicCard key={card.label} className="p-4 sm:p-5 space-y-2.5">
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
    </section>
  );
}
