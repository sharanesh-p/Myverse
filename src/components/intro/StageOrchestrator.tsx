"use client";

import React from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useVisitorPreferences } from "@/context/VisitorContext";
import type { OwnerProfile } from "@/types/universe";
import { CinematicIntro } from "./CinematicIntro";
import { PersonalIntro } from "./PersonalIntro";

export function StageOrchestrator({
  owner,
  mainContent,
}: {
  owner: OwnerProfile;
  mainContent: React.ReactNode;
}) {
  const { stage, isHydrated, reducedMotion } = useVisitorPreferences();

  // Brief dark obsidian hold during initial localStorage hydration to avoid intro flash
  if (!isHydrated) {
    return (
      <div
        className="min-h-screen w-full bg-[#090714] flex items-center justify-center"
        aria-busy="true"
        aria-label="Loading MyVerse"
      >
        <div className="h-9 w-9 rounded-full border-2 border-[#8B5CF6]/30 border-t-[#EC4899] animate-spin" />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <AnimatePresence mode="wait">
        {stage === "cinematic" && (
          <motion.div
            key="stage-cinematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <CinematicIntro />
          </motion.div>
        )}

        {stage === "personal" && (
          <motion.div
            key="stage-personal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <PersonalIntro owner={owner} />
          </motion.div>
        )}

        {stage === "main" && (
          <motion.div
            key="stage-main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {mainContent}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
