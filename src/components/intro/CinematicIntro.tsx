"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Accessibility,
  ArrowRight,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useVisitorPreferences } from "@/context/VisitorContext";
import { CosmicBackdrop } from "@/components/layout/CosmicBackdrop";
import { GlowButton } from "@/components/ui/GlowButton";
import { cn } from "@/lib/cn";

export function CinematicIntro() {
  const {
    enterPersonalStage,
    skipIntro,
    audioEnabled,
    toggleAudio,
    reducedMotion,
    toggleReducedMotion,
  } = useVisitorPreferences();

  return (
    <section
      aria-label="Cinematic MyVerse introduction"
      className="relative min-h-screen w-full overflow-hidden bg-[#090714] flex flex-col justify-between"
    >
      {/* Anime cosmic key art backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/hero-galaxy.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={cn(
            "object-cover object-center opacity-65 transition-transform duration-[14s] ease-out",
            !reducedMotion && "scale-[1.03]"
          )}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 40%, rgba(23,16,44,0.28) 0%, rgba(9,7,20,0.82) 72%, rgba(9,7,20,0.97) 100%)",
          }}
        />
      </div>

      {/* Starfield particle layer */}
      <CosmicBackdrop intensity="cinematic" />

      {/* Subtle anime celestial astrolabe rings */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className={cn(
            "h-[460px] w-[460px] sm:h-[620px] sm:w-[620px] rounded-full border border-[#C084FC]/14",
            !reducedMotion && "animate-slow-orbit"
          )}
        >
          <div className="h-2 w-2 rounded-full bg-[#EC4899] shadow-[0_0_12px_#EC4899] -mt-1 mx-auto" />
        </div>
        <div className="absolute h-[320px] w-[320px] sm:h-[440px] sm:w-[440px] rounded-full border border-dashed border-[#8B5CF6]/18" />
      </div>

      {/* Top minimal control bar */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-10 pt-5 sm:pt-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#C084FC]/20 bg-[#17102C]/70 backdrop-blur-md px-3 sm:px-3.5 py-1.5 whitespace-nowrap shrink-0">
          <Sparkles className="h-3.5 w-3.5 text-[#EC4899] shrink-0" aria-hidden />
          <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#C084FC]">
            Stage 01 · Arrival
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={
              reducedMotion
                ? "Disable reduced motion"
                : "Enable reduced motion"
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap",
              reducedMotion
                ? "border-[#EC4899]/45 bg-[#EC4899]/20 text-[#F5F3FF]"
                : "border-[#C084FC]/20 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
            )}
          >
            <Accessibility className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">
              {reducedMotion ? "Reduced Motion: On" : "Reduce Motion"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            aria-pressed={audioEnabled}
            aria-label={
              audioEnabled ? "Turn ambient music off" : "Turn ambient music on"
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition-colors cursor-pointer",
              audioEnabled
                ? "border-[#8B5CF6]/55 bg-[#8B5CF6]/25 text-[#F5F3FF]"
                : "border-[#C084FC]/20 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
            )}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden />
            )}
            <span className="hidden sm:inline">
              {audioEnabled ? "Ambient: On" : "Ambient: Off"}
            </span>
          </button>

          <button
            type="button"
            onClick={skipIntro}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C084FC]/20 bg-[#17102C]/70 backdrop-blur-md px-3 sm:px-3.5 py-1.5 text-xs font-medium text-[#B7AED4] hover:text-[#F5F3FF] hover:border-[#C084FC]/45 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Skip Intro</span>
            <SkipForward className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </header>

      {/* Center hero reveal */}
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center my-auto py-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="space-y-6"
        >
          <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.34em] text-[#C084FC]">
            Personal Entertainment Universe
          </p>

          <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold tracking-[0.12em] text-[#F5F3FF] drop-shadow-[0_0_40px_rgba(139,92,246,0.45)]">
            MY
            <span className="bg-gradient-to-r from-[#C084FC] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent">
              VERSE
            </span>
          </h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-xl font-light tracking-wide text-[#F5F3FF]/90"
          >
            &ldquo;Your World. Your Stories. Your Memories.&rdquo;
          </motion.p>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mx-auto max-w-xl text-sm sm:text-base text-[#B7AED4] leading-relaxed"
          >
            A quiet cosmic archive of video games, anime, cinema, manga, books,
            dramas, and the soundtracks that shaped them.
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.45 }}
            className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <GlowButton
              variant="primary"
              size="lg"
              onClick={enterPersonalStage}
              className="w-full sm:w-auto min-w-[210px]"
            >
              <span>Enter MyVerse</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </GlowButton>

            <GlowButton
              variant="secondary"
              size="lg"
              onClick={skipIntro}
              className="w-full sm:w-auto"
            >
              <span>Skip to Main Site</span>
            </GlowButton>
          </motion.div>
        </motion.div>
      </div>

      {/* Subtle footer note */}
      <footer className="relative z-10 px-6 pb-6 text-center">
        <p className="text-[11px] tracking-wider text-[#8278A8]">
          Your intro preference is remembered locally so future visits open
          seamlessly.
        </p>
      </footer>
    </section>
  );
}
