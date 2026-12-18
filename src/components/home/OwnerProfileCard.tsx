import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Quote, UserCheck } from "lucide-react";
import { OwnerProfile } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function OwnerProfileCard({ owner }: { owner: OwnerProfile }) {
  return (
    <CosmicCard className="p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative h-14 w-14 shrink-0 rounded-2xl overflow-hidden border border-[#C084FC]/35 shadow-[0_0_24px_-8px_rgba(139,92,246,0.65)]">
              <Image
                src={owner.avatarUrl}
                alt={`Profile portrait of ${owner.name}`}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-[#F5F3FF] truncate">
                  {owner.name}
                </h2>
                {owner.isPlaceholder && (
                  <StatusBadge label="Placeholder" tone="sample" />
                )}
              </div>
              <p className="text-xs text-[#C084FC] truncate">{owner.headline}</p>
            </div>
          </div>

          <span
            className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#522B91]/35 text-[#C084FC]"
            title="Universe Owner"
          >
            <UserCheck className="h-4 w-4" aria-hidden />
          </span>
        </div>

        <p className="text-xs sm:text-sm text-[#B7AED4] leading-relaxed">
          {owner.bio}
        </p>

        <div className="flex items-start gap-2 rounded-xl bg-[#090714]/60 border border-[#C084FC]/14 p-3 text-xs italic text-[#F5F3FF]/80">
          <Quote className="h-3.5 w-3.5 text-[#EC4899] shrink-0 mt-0.5" aria-hidden />
          <span>{owner.favoriteQuote}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C084FC]/12 text-xs">
        <span className="text-[#8278A8] truncate">{owner.locationLabel}</span>
        <Link
          href="/intro"
          className="inline-flex items-center gap-1 font-medium text-[#C084FC] hover:text-[#F5F3FF] shrink-0"
        >
          <span>Full Intro</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </CosmicCard>
  );
}
