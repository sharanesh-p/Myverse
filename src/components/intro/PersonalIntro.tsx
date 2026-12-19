"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clapperboard,
  Film,
  Gamepad2,
  Music2,
  Quote,
  Sparkles,
  Tv,
} from "lucide-react";
import { useVisitorPreferences } from "@/context/VisitorContext";
import { OWNER_CONFIG } from "@/config/owner";
import { CosmicBackdrop } from "@/components/layout/CosmicBackdrop";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MediaCategory, OwnerProfile } from "@/types/universe";

const INTEREST_ICONS: Record<
  MediaCategory,
  React.ComponentType<{ className?: string }>
> = {
  gaming: Gamepad2,
  anime: Sparkles,
  manga: BookOpen,
  movies: Film,
  "web-series": Tv,
  dramas: Clapperboard,
  music: Music2,
  "manga-books": BookOpen,
  "dramas-series": Clapperboard,
};

export function PersonalIntro({
  owner = OWNER_CONFIG,
}: {
  owner?: OwnerProfile;
}) {
  const { enterMainUniverse, replayIntro, reducedMotion } =
    useVisitorPreferences();

  return (
    <section
      aria-label="Personal introduction"
      className="relative min-h-screen w-full overflow-hidden bg-[#090714] flex flex-col justify-center px-4 py-12 sm:px-8"
    >
      <CosmicBackdrop intensity="subtle" />

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative z-10 mx-auto w-full max-w-5xl space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C084FC]/20 bg-[#17102C]/75 px-3.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C084FC]">
              Stage 02 · Meet The Curator
            </span>
          </div>

          <button
            type="button"
            onClick={replayIntro}
            className="inline-flex items-center gap-1.5 text-xs text-[#B7AED4] hover:text-[#F5F3FF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            <span>Back to Arrival</span>
          </button>
        </div>

        <CosmicCard elevated className="p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-center">
            {/* Configurable Profile Picture */}
            <div className="flex flex-col items-center md:items-start gap-3">
              <div className="relative h-48 w-48 sm:h-56 sm:w-56 rounded-2xl overflow-hidden border border-[#C084FC]/30 shadow-[0_18px_45px_-16px_rgba(139,92,246,0.55)]">
                <Image
                  src={owner.avatarUrl}
                  alt={`Profile artwork for ${owner.name}`}
                  fill
                  sizes="224px"
                  className="object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090714]/70 via-transparent to-transparent"
                  aria-hidden
                />
              </div>

              {owner.isPlaceholder && (
                <StatusBadge
                  label="Placeholder Profile · Configurable"
                  tone="sample"
                />
              )}
            </div>

            {/* Owner details & narrative */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#C084FC]">
                  {owner.locationLabel}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F3FF]">
                  {owner.name}
                </h1>
                <p className="text-sm sm:text-base font-medium text-[#EC4899]">
                  {owner.headline}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
                {owner.bio}
              </p>

              <blockquote className="flex items-start gap-2.5 rounded-xl border border-[#C084FC]/16 bg-[#090714]/55 px-4 py-3 text-xs sm:text-sm italic text-[#F5F3FF]/85">
                <Quote
                  className="h-4 w-4 text-[#C084FC] shrink-0 mt-0.5"
                  aria-hidden
                />
                <span>{owner.favoriteQuote}</span>
              </blockquote>
            </div>
          </div>

          {/* Entertainment Interests Constellation */}
          <div className="mt-8 pt-7 border-t border-[#C084FC]/14">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[#C084FC]">
                Entertainment Orbits
              </h2>
              <span className="text-xs text-[#8278A8]">
                Worlds documented inside MyVerse
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {owner.interests.map((interest) => {
                const Icon = INTEREST_ICONS[interest.category] ?? Sparkles;
                return (
                  <div
                    key={interest.id}
                    className="rounded-xl border border-[#C084FC]/16 bg-[#090714]/55 p-3.5 hover:border-[#C084FC]/35 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#522B91]/40 text-[#C084FC]">
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="text-sm font-medium text-[#F5F3FF]">
                        {interest.label}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#8278A8] leading-relaxed">
                      {interest.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#8278A8]">
              Configurable via{" "}
              <code className="text-[#C084FC]">src/config/owner.ts</code>,{" "}
              <code className="text-[#C084FC]">owner_profile</code>, or future Admin
              Dashboard.
            </p>
            <GlowButton
              variant="primary"
              size="lg"
              onClick={enterMainUniverse}
              className="w-full sm:w-auto"
            >
              <span>Explore MyVerse</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </GlowButton>
          </div>
        </CosmicCard>
      </motion.div>
    </section>
  );
}
