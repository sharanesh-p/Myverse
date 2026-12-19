"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { useVisitorPreferences } from "@/context/VisitorContext";
import { CosmicBackdrop } from "./CosmicBackdrop";
import { Sidebar } from "./Sidebar";
import { MobileDrawer } from "./MobileDrawer";
import { TopBar } from "./TopBar";
import { GlobalSearchModal } from "@/components/home/GlobalSearchModal";

export function AppShellClient({
  children,
  adminNavSlot,
  mobileAdminNavSlot,
}: {
  children: React.ReactNode;
  adminNavSlot?: React.ReactNode;
  mobileAdminNavSlot?: React.ReactNode;
}) {
  const { reducedMotion } = useVisitorPreferences();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Global Cmd/Ctrl+K shortcut for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="relative min-h-screen flex bg-[#090714] text-[#F5F3FF]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[#522B91] focus:px-4 focus:py-2 focus:text-sm focus:text-[#F5F3FF]"
        >
          Skip to main content
        </a>

        <CosmicBackdrop intensity="subtle" />

        <Sidebar />
        <MobileDrawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          adminSlot={mobileAdminNavSlot}
        />

        <div className="relative z-10 flex-1 flex flex-col min-w-0">
          <TopBar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            adminSlot={adminNavSlot}
          />

          <main
            id="main-content"
            className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 max-w-[1400px] w-full mx-auto"
          >
            {children}
          </main>
        </div>

        <GlobalSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
