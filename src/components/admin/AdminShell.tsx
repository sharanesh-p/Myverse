"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  Sparkles,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { MotionConfig } from "framer-motion";
import { signOutOwnerAction } from "@/app/admin/actions";
import { useVisitorPreferences } from "@/context/VisitorContext";
import { CosmicBackdrop } from "@/components/layout/CosmicBackdrop";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/media", label: "Media Library", icon: Layers },
  { href: "/admin/characters", label: "Characters", icon: Users },
  { href: "/admin/diary", label: "Diary Notes", icon: NotebookPen },
  { href: "/admin/profile", label: "Owner Profile", icon: UserCog },
];

export function AdminShell({
  ownerEmail,
  children,
}: {
  ownerEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { reducedMotion } = useVisitorPreferences();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (onNavigate?: () => void) => (
    <nav className="space-y-1.5" aria-label="Owner admin navigation">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-gradient-to-r from-[#522B91]/60 to-[#25213B]/85 text-[#F5F3FF] border border-[#C084FC]/30"
                : "text-[#B7AED4] border border-transparent hover:text-[#F5F3FF] hover:bg-[#17102C]"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[#EC4899]" : "text-[#8278A8]"
              )}
              aria-hidden
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="relative min-h-screen flex bg-[#090714] text-[#F5F3FF]">
        <CosmicBackdrop intensity="subtle" />

        {/* Desktop Admin Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen w-[260px] shrink-0 border-r border-[#C084FC]/14 bg-[#090714]/90 backdrop-blur-xl z-30">
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#C084FC]/12">
            <Link href="/admin" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] shadow-[0_0_20px_-4px_rgba(236,72,153,0.65)]">
                <Sparkles className="h-4 w-4 text-[#F5F3FF]" aria-hidden />
              </span>
              <div>
                <span className="font-display block text-base font-bold tracking-[0.14em] text-[#F5F3FF]">
                  MYVERSE
                </span>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#EC4899]">
                  Owner Admin
                </span>
              </div>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
            {navContent()}
          </div>

          <div className="p-3 border-t border-[#C084FC]/12 space-y-2.5">
            <div className="rounded-xl bg-[#17102C]/85 border border-[#C084FC]/16 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#C084FC]">
                Signed In Owner
              </p>
              <p className="mt-0.5 text-xs text-[#F5F3FF] truncate">
                {ownerEmail}
              </p>
            </div>

            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#C084FC]/30 bg-[#17102C]/85 px-3 py-2 text-xs font-medium text-[#F5F3FF] hover:border-[#C084FC]/55 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
              <span>View Public Website</span>
            </Link>

            <form action={signOutOwnerAction}>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-2 text-xs font-medium text-[#F9A8D4] hover:bg-[#EC4899]/24 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
          >
            <div
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#090714]/80 backdrop-blur-sm"
            />
            <aside className="relative z-10 w-[280px] max-w-[84vw] h-full flex flex-col border-r border-[#C084FC]/20 bg-[#090714] p-4 space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold tracking-[0.14em] text-[#F5F3FF]">
                  MYVERSE ADMIN
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close admin menu"
                  className="p-2 rounded-lg text-[#B7AED4] hover:text-[#F5F3FF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {navContent(() => setMobileOpen(false))}
              </div>
              <div className="space-y-2 pt-3 border-t border-[#C084FC]/14">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#C084FC]/30 bg-[#17102C]/85 px-3 py-2 text-xs font-medium text-[#F5F3FF]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                  <span>View Public Website</span>
                </Link>
                <form action={signOutOwnerAction}>
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-2 text-xs font-medium text-[#F9A8D4] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden />
                    <span>Sign Out</span>
                  </button>
                </form>
              </div>
            </aside>
          </div>
        )}

        {/* Main Viewport */}
        <div className="relative z-10 flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 h-16 border-b border-[#C084FC]/12 bg-[#090714]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin menu"
                className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-[#C084FC]/20 bg-[#17102C]/80 text-[#F5F3FF] cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>
              <StatusBadge label="Protected Owner Area" tone="supernova" />
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/30 bg-[#17102C]/85 px-3 py-1.5 text-xs font-medium text-[#F5F3FF] hover:border-[#C084FC]/60 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#C084FC]" aria-hidden />
                <span className="hidden sm:inline">View Public Website</span>
                <span className="sm:hidden">Public Site</span>
              </Link>
              <form action={signOutOwnerAction} className="lg:hidden">
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-1.5 text-xs font-medium text-[#F9A8D4] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden />
                </button>
              </form>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 max-w-[1320px] w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
