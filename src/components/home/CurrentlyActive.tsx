import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gamepad2, Tv } from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import { getCategoryLabel } from "@/lib/universeFormatters";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";

function ActiveRowCard({ item }: { item: EntertainmentItem }) {
  const categoryLabel = getCategoryLabel(item.category);
  const subline =
    item.category === "anime"
      ? `${item.characters?.length ?? 0} favourite characters`
      : item.personalReview ?? item.description ?? categoryLabel;

  return (
    <Link href={`/item/${item.slug}`} className="group block">
      <CosmicCard interactive className="p-3.5 sm:p-4 flex gap-4 items-center">
        <div className="relative h-24 w-18 shrink-0 rounded-xl overflow-hidden border border-[#C084FC]/20 bg-[#090714]">
          <Image
            src={item.coverImage}
            alt={`${item.title} poster`}
            fill
            sizes="72px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {item.status ? (
              <MediaStatusBadge status={item.status} />
            ) : (
              <StatusBadge label={categoryLabel} tone="nebula" />
            )}
            {item.personalRating > 0 && (
              <RatingDisplay rating={item.personalRating} compact />
            )}
          </div>

          <h3 className="font-display text-sm sm:text-base font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors truncate">
            {item.title}
          </h3>

          <p className="text-xs text-[#C084FC] truncate">{categoryLabel}</p>
          <p className="text-xs text-[#8278A8] line-clamp-1">{subline}</p>
        </div>

        <ArrowRight
          className="hidden sm:block h-4 w-4 text-[#8278A8] group-hover:text-[#EC4899] shrink-0 transition-colors"
          aria-hidden
        />
      </CosmicCard>
    </Link>
  );
}

export function CurrentlyActive({
  playing,
  watching,
  isSample = true,
}: {
  playing: EntertainmentItem[];
  watching: EntertainmentItem[];
  isSample?: boolean;
}) {
  if (playing.length === 0 && watching.length === 0) {
    return null;
  }

  return (
    <section aria-label="Currently playing and watching" className="space-y-4">
      <SectionHeader
        eyebrow="In Orbit Right Now"
        title="Currently Playing & Watching"
        description={
          isSample
            ? "Active sample journeys across interactive worlds, anime, web series, and dramas."
            : "Active journeys across games, anime, web series, and dramas."
        }
        isSample={isSample}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currently Playing */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-[#F5F3FF]">
              <Gamepad2 className="h-4 w-4 text-[#EC4899]" aria-hidden />
              <span>Currently Playing</span>
            </div>
            <StatusBadge label="Gaming" tone="nebula" />
          </div>
          <div className="space-y-3">
            {playing.length > 0 ? (
              playing.map((item) => <ActiveRowCard key={item.id} item={item} />)
            ) : (
              <CosmicCard className="p-4 text-xs text-[#8278A8]">
                No games currently marked as playing.
              </CosmicCard>
            )}
          </div>
        </div>

        {/* Currently Watching */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-[#F5F3FF]">
              <Tv className="h-4 w-4 text-[#C084FC]" aria-hidden />
              <span>Currently Watching</span>
            </div>
            <StatusBadge label="Anime · Series · Dramas" tone="nebula" />
          </div>
          <div className="space-y-3">
            {watching.length > 0 ? (
              watching.map((item) => <ActiveRowCard key={item.id} item={item} />)
            ) : (
              <CosmicCard className="p-4 text-xs text-[#8278A8]">
                No anime, web series, or dramas currently marked as watching.
              </CosmicCard>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
