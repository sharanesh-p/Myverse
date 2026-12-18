import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";

export function getMetadataSummary(item: EntertainmentItem): string {
  switch (item.metadata.kind) {
    case "gaming":
      return `${item.metadata.platform} · ${item.metadata.hoursPlayed ?? 0}h · ${item.releaseYear}`;
    case "anime":
      return `${item.metadata.studio} · Ep ${item.metadata.episodesWatched}/${item.metadata.totalEpisodes} · ${item.releaseYear}`;
    case "manga-books":
      return `${item.metadata.format} · ${item.metadata.author} · ${item.metadata.chaptersOrPages ?? item.releaseYear}`;
    case "movies":
      return `${item.metadata.director} · ${item.metadata.runtimeMinutes}m · ${item.metadata.releaseYear}`;
    case "dramas-series":
      return `${item.metadata.origin} · S${item.metadata.seasonsWatched}/${item.metadata.totalSeasons} · ${item.releaseYear}`;
    case "music":
      return `${item.metadata.artist} · ${item.metadata.releaseType} · ${item.releaseYear}`;
  }
}

export function MediaPosterCard({ item }: { item: EntertainmentItem }) {
  return (
    <Link href={`/item/${item.slug}`} className="group block h-full">
      <CosmicCard
        interactive
        className="h-full overflow-hidden flex flex-col justify-between"
      >
        <div>
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#090714]">
            <Image
              src={item.coverImage}
              alt={`${item.title} cover artwork`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090714] via-[#090714]/25 to-transparent"
              aria-hidden
            />

            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <MediaStatusBadge status={item.status} />
              <RatingDisplay rating={item.personalRating} compact />
            </div>

            {item.isFavorite && (
              <span
                className="absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#090714]/75 border border-[#EC4899]/45 text-[#EC4899]"
                title="Favorite"
              >
                <Heart className="h-3.5 w-3.5 fill-current" aria-hidden />
              </span>
            )}
          </div>

          <div className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors line-clamp-1">
                {item.title}
              </h3>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[#8278A8] group-hover:text-[#EC4899] transition-colors mt-0.5"
                aria-hidden
              />
            </div>

            <p className="text-xs text-[#C084FC] truncate">
              {getMetadataSummary(item)}
            </p>

            <p className="text-xs text-[#B7AED4] line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-1 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {item.genres.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="rounded-md bg-[#090714]/70 border border-[#C084FC]/14 px-2 py-0.5 text-[10px] text-[#B7AED4]"
              >
                {genre}
              </span>
            ))}
          </div>
          {item.isSampleData && (
            <StatusBadge
              label="Sample"
              tone="sample"
              className="text-[10px] px-2 py-0"
            />
          )}
        </div>
      </CosmicCard>
    </Link>
  );
}
