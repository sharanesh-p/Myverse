import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Heart,
  Link2,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import {
  getCategoryHref,
  getCategoryLabel,
} from "@/lib/universeFormatters";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MediaPosterCard } from "@/components/home/MediaPosterCard";
import { AnimeCharactersShowcase } from "@/components/anime/AnimeCharactersShowcase";
import { CosmicAudioPlayer } from "@/components/music/CosmicAudioPlayer";

interface DetailFact {
  label: string;
  value: string;
}

function getOptionalArchiveFacts(item: EntertainmentItem): DetailFact[] {
  const facts: DetailFact[] = [];
  if (item.releaseYear) {
    facts.push({ label: "Release Year", value: String(item.releaseYear) });
  }
  facts.push({ label: "Date Added", value: item.dateAdded });
  if (item.startDate) {
    facts.push({ label: "Started", value: item.startDate });
  }
  if (item.completionDate) {
    facts.push({ label: "Completed", value: item.completionDate });
  }
  return facts;
}

export function ItemDetailView({
  item,
  relatedItems,
}: {
  item: EntertainmentItem;
  relatedItems: EntertainmentItem[];
}) {
  const categoryLabel = getCategoryLabel(item.category);
  const categoryHref = getCategoryHref(item.category);
  const isAnime = item.category === "anime";
  const isManga = item.category === "manga";
  const isMusic = item.category === "music";
  const archiveFacts = getOptionalArchiveFacts(item);

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb & Back navigation */}
      <nav
        aria-label="Item breadcrumb"
        className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
      >
        <div className="flex flex-wrap items-center gap-2 text-[#8278A8]">
          <Link href="/" className="hover:text-[#F5F3FF] transition-colors">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={categoryHref}
            className="hover:text-[#C084FC] transition-colors"
          >
            {categoryLabel}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-[#F5F3FF] font-medium truncate max-w-[240px] sm:max-w-none">
            {item.title}
          </span>
        </div>

        <Link
          href={categoryHref}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/20 bg-[#17102C]/75 px-3.5 py-1.5 text-xs font-medium text-[#C084FC] hover:text-[#F5F3FF] hover:border-[#C084FC]/45 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>Back to {categoryLabel}</span>
        </Link>
      </nav>

      {/* Main Hero Artwork & Details */}
      <CosmicCard elevated className="p-6 sm:p-8 lg:p-10 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{ background: item.coverAccent }}
          aria-hidden
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] gap-8 items-start">
          {/* Framed Poster / Artwork */}
          <div className="mx-auto md:mx-0 w-full max-w-[280px] space-y-3">
            <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-[#C084FC]/30 shadow-[0_24px_60px_-20px_rgba(139,92,246,0.65)] bg-[#090714]">
              <Image
                src={item.coverImage}
                alt={`${item.title} cover artwork`}
                fill
                priority
                sizes="(max-width: 768px) 280px, 300px"
                className="object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {item.isFavorite ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/16 px-3 py-1 text-xs font-medium text-[#F9A8D4]">
                  <Heart className="h-3.5 w-3.5 fill-current" aria-hidden />
                  <span>Favorite Entry</span>
                </span>
              ) : (
                <span className="text-xs text-[#8278A8]">Archive Entry</span>
              )}
              {item.personalRating > 0 && (
                <RatingDisplay rating={item.personalRating} />
              )}
            </div>
          </div>

          {/* Core Details */}
          <div className="space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={categoryLabel} tone="nebula" />
                {item.status && <MediaStatusBadge status={item.status} />}
                {item.wishlistPriority && (
                  <StatusBadge
                    label={`Priority: ${item.wishlistPriority}`}
                    tone="starlight"
                  />
                )}
                {item.isSampleData && (
                  <StatusBadge label="Sample Preview" tone="sample" />
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
                {item.title}
              </h1>

              {/* Anime strictly omits description */}
              {!isAnime && item.description && (
                <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>

            {/* Integrated Music Player for Music entries */}
            {isMusic && (
              <CosmicAudioPlayer
                title={item.title}
                audioUrl={item.audioUrl}
                artworkUrl={item.coverImage}
              />
            )}

            {/* Connected Anime Card for Manga entries */}
            {isManga && item.relatedAnime && (
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
                  <Link2 className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
                  <span>Anime Adaptation</span>
                </p>
                <Link
                  href={`/item/${item.relatedAnime.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-[#C084FC]/25 bg-[#090714]/75 p-3.5 hover:border-[#EC4899]/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative h-16 w-12 shrink-0 rounded-xl overflow-hidden border border-[#C084FC]/25 bg-[#17102C]">
                      <Image
                        src={item.relatedAnime.coverImage}
                        alt={`${item.relatedAnime.title} anime cover`}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
                        Connected Anime
                      </span>
                      <p className="font-display text-sm sm:text-base font-semibold text-[#F5F3FF] group-hover:text-[#EC4899] transition-colors truncate">
                        {item.relatedAnime.title}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#8278A8] group-hover:text-[#EC4899] transition-colors"
                    aria-hidden
                  />
                </Link>
              </div>
            )}

            {/* Genres & Mood Tags (only when populated) */}
            {(item.genres.length > 0 || item.moodTags.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {item.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-lg border border-[#C084FC]/20 bg-[#090714]/70 px-3 py-1 text-xs text-[#F5F3FF]"
                  >
                    {genre}
                  </span>
                ))}
                {item.moodTags.map((mood) => (
                  <span
                    key={mood}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 px-3 py-1 text-xs text-[#F9A8D4]"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden />
                    {mood}
                  </span>
                ))}
              </div>
            )}

            {/* Optional Archive Dates Grid */}
            {archiveFacts.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[#C084FC]/14">
                {archiveFacts.map((field) => (
                  <div
                    key={field.label}
                    className="rounded-xl border border-[#C084FC]/14 bg-[#090714]/60 px-3.5 py-2.5"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8278A8]">
                      {field.label}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-[#F5F3FF] truncate">
                      {field.value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CosmicCard>

      {/* ANIME: Favourite Character Cards & Expandable Quotes */}
      {isAnime && (
        <AnimeCharactersShowcase
          animeTitle={item.title}
          characters={item.characters ?? []}
        />
      )}

      {/* NON-ANIME: Optional Personal Review Section (only displayed when a review exists) */}
      {!isAnime && item.personalReview && (
        <CosmicCard className="p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#C084FC]">
              <MessageSquareQuote
                className="h-4 w-4 text-[#EC4899]"
                aria-hidden
              />
              <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
                Personal Review
              </h2>
            </div>
            {item.reviewDate && (
              <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#8278A8]">
                <Calendar className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                Logged {item.reviewDate}
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
            {item.personalReview}
          </p>
        </CosmicCard>
      )}

      {/* Related Items in the same category */}
      {relatedItems.length > 0 && (
        <section aria-label={`More in ${categoryLabel}`} className="space-y-4">
          <SectionHeader
            eyebrow={categoryLabel}
            title={`More in ${categoryLabel}`}
            href={categoryHref}
            linkLabel={`All ${categoryLabel}`}
            isSample={relatedItems.some((rel) => rel.isSampleData)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedItems.map((rel) => (
              <MediaPosterCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
