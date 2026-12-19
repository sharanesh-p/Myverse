import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Heart, MessageSquareQuote } from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import { getCategoryLabel } from "@/lib/universeFormatters";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { getMetadataSummary } from "@/components/home/MediaPosterCard";
import { CosmicAudioPlayer } from "@/components/music/CosmicAudioPlayer";

export function CollectionList({ items }: { items: EntertainmentItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isAnime = item.category === "anime";
        const isMusic = item.category === "music";

        return (
          <CosmicCard
            key={item.id}
            interactive
            className="p-4 sm:p-5 space-y-3 group"
          >
            <Link
              href={`/item/${item.slug}`}
              className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start sm:items-center"
            >
              <div className="relative h-32 w-24 sm:h-36 sm:w-28 shrink-0 rounded-xl overflow-hidden border border-[#C084FC]/22 bg-[#090714]">
                <Image
                  src={item.coverImage}
                  alt={`${item.title} artwork`}
                  fill
                  sizes="112px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {item.isFavorite && (
                  <span
                    className="absolute bottom-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#090714]/80 border border-[#EC4899]/45 text-[#EC4899]"
                    title="Favorite"
                  >
                    <Heart className="h-3 w-3 fill-current" aria-hidden />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.status ? (
                      <MediaStatusBadge status={item.status} />
                    ) : (
                      <StatusBadge
                        label={getCategoryLabel(item.category)}
                        tone="nebula"
                      />
                    )}
                    {item.releaseYear && (
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#8278A8]">
                        <Calendar className="h-3 w-3 text-[#C084FC]" aria-hidden />
                        {item.releaseYear}
                      </span>
                    )}
                    {item.isSampleData && (
                      <StatusBadge
                        label="Sample"
                        tone="sample"
                        className="text-[10px] px-2 py-0"
                      />
                    )}
                  </div>
                  {item.personalRating > 0 && (
                    <RatingDisplay rating={item.personalRating} />
                  )}
                </div>

                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#C084FC] mt-0.5">
                    {getMetadataSummary(item)}
                  </p>
                </div>

                {!isAnime && item.description && (
                  <p className="text-xs sm:text-sm text-[#B7AED4] line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                )}

                {!isAnime && item.personalReview && (
                  <p className="flex items-start gap-2 rounded-xl bg-[#090714]/55 border border-[#C084FC]/12 px-3 py-2 text-xs text-[#F5F3FF]/80 line-clamp-1">
                    <MessageSquareQuote
                      className="h-3.5 w-3.5 text-[#EC4899] shrink-0 mt-0.5"
                      aria-hidden
                    />
                    <span className="truncate">{item.personalReview}</span>
                  </p>
                )}

                {item.genres.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {item.genres.slice(0, 3).map((genre) => (
                      <span
                        key={genre}
                        className="rounded-md bg-[#090714]/70 border border-[#C084FC]/12 px-2 py-0.5 text-[11px] text-[#8278A8]"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <ArrowRight
                className="hidden md:block h-5 w-5 text-[#8278A8] group-hover:text-[#EC4899] shrink-0 transition-colors"
                aria-hidden
              />
            </Link>

            {isMusic && item.audioUrl && (
              <CosmicAudioPlayer
                title={item.title}
                audioUrl={item.audioUrl}
                compact
              />
            )}
          </CosmicCard>
        );
      })}
    </div>
  );
}
