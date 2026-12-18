import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Heart,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import { CATEGORY_LABELS } from "@/lib/universeFormatters";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MediaPosterCard } from "@/components/home/MediaPosterCard";

interface MetadataField {
  label: string;
  value: string;
}

function getCategoryMetadataFields(item: EntertainmentItem): MetadataField[] {
  const fields: MetadataField[] = [
    { label: "Release Year", value: String(item.releaseYear) },
  ];

  switch (item.metadata.kind) {
    case "gaming":
      fields.push(
        { label: "Platform", value: item.metadata.platform },
        { label: "Developer", value: item.metadata.developer },
        {
          label: "Playtime",
          value:
            item.metadata.hoursPlayed && item.metadata.hoursPlayed > 0
              ? `${item.metadata.hoursPlayed} hours`
              : "Not started",
        }
      );
      if (item.metadata.completionType) {
        fields.push({
          label: "Progress",
          value: item.metadata.completionType,
        });
      }
      break;
    case "anime":
      fields.push(
        { label: "Studio", value: item.metadata.studio },
        {
          label: "Episodes",
          value: `${item.metadata.episodesWatched} / ${item.metadata.totalEpisodes}`,
        }
      );
      if (item.metadata.seasons) {
        fields.push({
          label: "Seasons",
          value: String(item.metadata.seasons),
        });
      }
      if (item.metadata.season) {
        fields.push({ label: "Broadcast", value: item.metadata.season });
      }
      break;
    case "manga-books":
      fields.push(
        { label: "Format", value: item.metadata.format },
        { label: "Author", value: item.metadata.author }
      );
      if (item.metadata.chaptersOrPages) {
        fields.push({
          label: "Chapters / Length",
          value: item.metadata.chaptersOrPages,
        });
      }
      break;
    case "movies":
      fields.push(
        { label: "Director", value: item.metadata.director },
        { label: "Runtime", value: `${item.metadata.runtimeMinutes} minutes` }
      );
      break;
    case "dramas-series":
      fields.push(
        { label: "Origin", value: item.metadata.origin },
        {
          label: "Seasons",
          value: `${item.metadata.seasonsWatched} / ${item.metadata.totalSeasons}`,
        }
      );
      if (item.metadata.totalEpisodes) {
        fields.push({
          label: "Episodes",
          value: `${item.metadata.episodesWatched ?? 0} / ${item.metadata.totalEpisodes}`,
        });
      }
      break;
    case "music":
      fields.push(
        { label: "Artist", value: item.metadata.artist },
        { label: "Release Type", value: item.metadata.releaseType }
      );
      if (item.metadata.favoriteTrack) {
        fields.push({
          label: "Favorite Track",
          value: item.metadata.favoriteTrack,
        });
      }
      break;
  }

  fields.push({ label: "Date Added", value: item.dateAdded });
  if (item.startDate) {
    fields.push({ label: "Started", value: item.startDate });
  }
  if (item.completionDate) {
    fields.push({ label: "Completed", value: item.completionDate });
  }

  return fields;
}

export function ItemDetailView({
  item,
  relatedItems,
}: {
  item: EntertainmentItem;
  relatedItems: EntertainmentItem[];
}) {
  const categoryLabel = CATEGORY_LABELS[item.category];
  const metadataFields = getCategoryMetadataFields(item);

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb & Back navigation */}
      <nav
        aria-label="Item breadcrumb"
        className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
      >
        <div className="flex flex-wrap items-center gap-2 text-[#8278A8]">
          <Link
            href="/"
            className="hover:text-[#F5F3FF] transition-colors"
          >
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={`/${item.category}`}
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
          href={`/${item.category}`}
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
          {/* Framed Poster */}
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
              <RatingDisplay rating={item.personalRating} />
            </div>
          </div>

          {/* Synopsis, Badges, Metadata */}
          <div className="space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={categoryLabel} tone="nebula" />
                <MediaStatusBadge status={item.status} />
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

              {item.subtitle && (
                <p className="text-sm sm:text-base font-medium text-[#C084FC]">
                  {item.subtitle}
                </p>
              )}

              <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Genres & Mood Tags */}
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

            {/* Category Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[#C084FC]/14">
              {metadataFields.map((field) => (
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
          </div>
        </div>
      </CosmicCard>

      {/* Personal Review Section */}
      <CosmicCard className="p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#C084FC]">
            <MessageSquareQuote className="h-4 w-4 text-[#EC4899]" aria-hidden />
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

        {item.personalReview ? (
          <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
            {item.personalReview}
          </p>
        ) : (
          <p className="text-sm text-[#8278A8] italic">
            No personal review has been logged yet—this sample entry is queued in
            the wishlist.
          </p>
        )}
      </CosmicCard>

      {/* Related Items */}
      {relatedItems.length > 0 && (
        <section aria-label={`More in ${categoryLabel}`} className="space-y-4">
          <SectionHeader
            eyebrow={categoryLabel}
            title={`More in ${categoryLabel}`}
            href={`/${item.category}`}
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
