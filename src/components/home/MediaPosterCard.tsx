import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import { getCategoryLabel } from "@/lib/universeFormatters";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { CosmicAudioPlayer } from "@/components/music/CosmicAudioPlayer";

export function getMetadataSummary(item: EntertainmentItem): string {
  const parts: string[] = [getCategoryLabel(item.category)];

  if (item.category === "anime") {
    const count = item.characters?.length ?? 0;
    if (count > 0) {
      parts.push(`${count} ${count === 1 ? "character" : "characters"}`);
    }
  } else if (item.category === "manga" && item.relatedAnime) {
    parts.push(`Anime: ${item.relatedAnime.title}`);
  } else if (item.category === "music") {
    parts.push(item.audioUrl ? "Playable Audio" : "Song Entry");
  }

  if (item.releaseYear) {
    parts.push(String(item.releaseYear));
  }

  return parts.join(" · ");
}

export function MediaPosterCard({ item }: { item: EntertainmentItem }) {
  const isMusic = item.category === "music";

  return (
    <CosmicCard
      interactive
      className="h-full overflow-hidden flex flex-col justify-between group"
    >
      <Link href={`/item/${item.slug}`} className="block flex-1">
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
            {item.status ? (
              <MediaStatusBadge status={item.status} />
            ) : (
              <StatusBadge label={getCategoryLabel(item.category)} tone="nebula" />
            )}
            {item.personalRating > 0 && (
              <RatingDisplay rating={item.personalRating} compact />
            )}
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

          {item.category !== "anime" && item.description && (
            <p className="text-xs text-[#B7AED4] line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>
      </Link>

      {/* Integrated compact player kept outside <Link> so playback controls never trigger navigation */}
      {isMusic && item.audioUrl && (
        <div className="px-3.5 pb-3">
          <CosmicAudioPlayer
            title={item.title}
            audioUrl={item.audioUrl}
            compact
          />
        </div>
      )}

      {(item.genres.length > 0 || item.isSampleData) && (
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
      )}
    </CosmicCard>
  );
}
