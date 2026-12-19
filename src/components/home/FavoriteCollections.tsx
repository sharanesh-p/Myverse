import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { FavoriteCollectionPreview } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function FavoriteCollections({
  collections,
  isSample = true,
}: {
  collections: FavoriteCollectionPreview[];
  isSample?: boolean;
}) {
  if (collections.length === 0) return null;

  return (
    <section aria-label="Favorite collections" className="space-y-4">
      <SectionHeader
        eyebrow="Curations"
        title="Favorite Collections"
        description={
          isSample
            ? "Themed sample constellations grouping resonant stories across mediums."
            : "Themed constellations grouping resonant stories across mediums."
        }
        href="/characters"
        linkLabel="Character Universe"
        isSample={isSample}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {collections.map((collection) => (
          <Link key={collection.id} href={collection.href} className="group block">
            <CosmicCard
              interactive
              className={`h-full p-5 sm:p-6 bg-gradient-to-br ${collection.accentGradient} flex flex-col justify-between gap-5`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C084FC]">
                    {collection.categoryLabel}
                  </span>
                  <StatusBadge
                    label={`${collection.itemCount} items`}
                    tone="neutral"
                  />
                </div>

                <h3 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#EC4899] transition-colors">
                  {collection.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#B7AED4] leading-relaxed">
                  {collection.subtitle}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#C084FC]/14">
                <div className="space-y-1.5">
                  {collection.highlightTitles.map((title) => (
                    <div
                      key={title}
                      className="flex items-center gap-2 text-xs text-[#F5F3FF]/85"
                    >
                      <Sparkles
                        className="h-3 w-3 text-[#EC4899] shrink-0"
                        aria-hidden
                      />
                      <span className="truncate">{title}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-[#C084FC] pt-1">
                  <span>Open constellation</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden
                  />
                </div>
              </div>
            </CosmicCard>
          </Link>
        ))}
      </div>
    </section>
  );
}
