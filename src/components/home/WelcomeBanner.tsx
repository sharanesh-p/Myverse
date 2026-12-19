"use client";

import React from "react";
import Image from "next/image";
import { Compass, RotateCcw, Sparkles } from "lucide-react";
import { useVisitorPreferences } from "@/context/VisitorContext";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function WelcomeBanner({
  source,
  hasSampleRows,
}: {
  source: DataSourceMode;
  hasSampleRows: boolean;
}) {
  const { replayIntro } = useVisitorPreferences();

  const sourceBadgeLabel =
    source === "sample"
      ? "Sample Preview Content"
      : source === "supabase" && hasSampleRows
        ? "Live DB · Sample Seed"
        : source === "error"
          ? "Database Unavailable"
          : "Live Universe";

  const sourceBadgeTone =
    source === "error"
      ? "supernova"
      : source === "sample" || hasSampleRows
        ? "sample"
        : "starlight";

  return (
    <CosmicCard elevated className="relative overflow-hidden p-6 sm:p-8 lg:p-10">
      {/* Background atmospheric artwork */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/hero-galaxy.jpg"
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 1100px"
          className="object-cover object-center opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(9,7,20,0.95) 0%, rgba(23,16,44,0.86) 55%, rgba(82,43,145,0.42) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label="Observatory · Stage 03" tone="nebula" />
            <StatusBadge label={sourceBadgeLabel} tone={sourceBadgeTone} />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F3FF]">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-[#C084FC] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent">
              MYVERSE
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#B7AED4] leading-relaxed">
            Your World. Your Stories. Your Memories. Explore curated games,
            anime, manga, web series, dramas, and soundtracks in a calm, dark
            cosmic archive.
          </p>

          <p className="text-xs text-[#8278A8]">
            {source === "sample"
              ? "Running in Sample Preview Mode while Supabase environment variables remain unconfigured."
              : source === "error"
                ? "Supabase environment variables are set, but the database could not be reached."
                : hasSampleRows
                  ? "Connected to Supabase PostgreSQL with clearly marked sample seed entries."
                  : "Connected live to the MyVerse Supabase archive."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <GlowButton href="/intro" variant="secondary" size="md">
            <Compass className="h-4 w-4 text-[#C084FC]" aria-hidden />
            <span>Curator Profile</span>
          </GlowButton>

          <GlowButton
            variant="ghost"
            size="md"
            onClick={replayIntro}
            className="border border-[#C084FC]/20"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            <span>Replay Arrival</span>
          </GlowButton>

          <GlowButton href="/characters" variant="primary" size="md">
            <Sparkles className="h-4 w-4" aria-hidden />
            <span>Character Universe</span>
          </GlowButton>
        </div>
      </div>
    </CosmicCard>
  );
}
