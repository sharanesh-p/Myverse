import React from "react";
import Link from "next/link";
import { Calendar, NotebookPen } from "lucide-react";
import { DiaryEntry } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function LatestDiary({
  entries,
  isSample = true,
}: {
  entries: DiaryEntry[];
  isSample?: boolean;
}) {
  if (entries.length === 0) return null;

  return (
    <section aria-label="Latest diary entries" className="space-y-4">
      <SectionHeader
        eyebrow="Reflections"
        title="Latest Diary Entries"
        description={
          isSample
            ? "Sample late-night notes capturing scenes, tracks, and moments worth remembering."
            : "Late-night notes capturing scenes, tracks, and moments worth remembering."
        }
        href="/diary"
        linkLabel="Read Diary"
        isSample={isSample}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {entries.map((entry) => (
          <Link key={entry.id} href="/diary" className="group block">
            <CosmicCard
              interactive
              className="h-full p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#8278A8]">
                    <Calendar className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                    {entry.date}
                  </span>
                  <StatusBadge label={entry.mood} tone="nebula" />
                </div>

                <h3 className="font-display text-base font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors">
                  {entry.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#B7AED4] leading-relaxed">
                  {entry.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#C084FC]/12 text-[11px] text-[#8278A8]">
                <span className="inline-flex items-center gap-1.5">
                  <NotebookPen className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
                  {entry.isSampleData
                    ? "Sample Journal Note"
                    : "Journal Note"}
                </span>
                <span className="text-[#C084FC]">Open →</span>
              </div>
            </CosmicCard>
          </Link>
        ))}
      </div>
    </section>
  );
}
