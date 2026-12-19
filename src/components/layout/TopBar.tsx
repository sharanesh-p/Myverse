"use client";

import React from "react";
import {
  Accessibility,
  Menu,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useVisitorPreferences } from "@/context/VisitorContext";
import { cn } from "@/lib/cn";

export function TopBar({
  onOpenMobileMenu,
  onOpenSearch,
  adminSlot,
}: {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  adminSlot?: React.ReactNode;
}) {
  const {
    reducedMotion,
    toggleReducedMotion,
    audioEnabled,
    toggleAudio,
    replayIntro,
  } = useVisitorPreferences();

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-[#C084FC]/12 bg-[#090714]/75 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C084FC]/20 bg-[#17102C]/80 text-[#F5F3FF] hover:border-[#C084FC]/45 cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 rounded-xl border border-[#C084FC]/18 bg-[#17102C]/70 px-3 sm:px-3.5 py-2 text-xs sm:text-sm text-[#B7AED4] hover:text-[#F5F3FF] hover:border-[#C084FC]/38 transition-colors flex-1 min-w-0 max-w-[160px] sm:flex-none sm:max-w-none sm:w-72 md:w-80 cursor-pointer"
          aria-label="Open global universe search (Ctrl+K)"
        >
          <Search className="h-4 w-4 text-[#C084FC] shrink-0" aria-hidden />
          <span className="truncate">Search universe...</span>
          <kbd className="ml-auto hidden sm:inline-flex items-center rounded bg-[#25213B] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[#8278A8] border border-[#C084FC]/15">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right utility controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {adminSlot}
        <button
          type="button"
          onClick={toggleReducedMotion}
          aria-pressed={reducedMotion}
          title={
            reducedMotion
              ? "Reduced motion enabled (click to restore animations)"
              : "Enable reduced motion"
          }
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
            reducedMotion
              ? "border-[#EC4899]/40 bg-[#EC4899]/15 text-[#F9A8D4]"
              : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
          )}
        >
          <Accessibility className="h-3.5 w-3.5" aria-hidden />
          <span className="hidden md:inline">
            {reducedMotion ? "Motion Reduced" : "Reduce Motion"}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleAudio}
          aria-pressed={audioEnabled}
          aria-label={
            audioEnabled ? "Mute ambient audio" : "Play ambient cosmic audio"
          }
          title={audioEnabled ? "Ambient audio: On" : "Ambient audio: Off"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
            audioEnabled
              ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-[#F5F3FF]"
              : "border-[#C084FC]/18 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
          )}
        >
          {audioEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden />
          )}
          <span className="hidden xl:inline">
            {audioEnabled ? "Audio On" : "Audio Off"}
          </span>
        </button>

        <button
          type="button"
          onClick={replayIntro}
          title="Replay cinematic introduction"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/18 bg-[#17102C]/70 px-2.5 py-1.5 text-xs font-medium text-[#B7AED4] hover:text-[#F5F3FF] hover:border-[#C084FC]/40 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          <span className="hidden sm:inline">Replay Intro</span>
        </button>
      </div>
    </header>
  );
}
