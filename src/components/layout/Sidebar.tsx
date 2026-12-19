"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Clock,
  Film,
  Gamepad2,
  Heart,
  Home,
  MessageSquareQuote,
  Music2,
  NotebookPen,
  Sparkles,
  Tv,
} from "lucide-react";
import { NAV_ITEMS, NavItem } from "@/config/navigation";
import { useVisitorPreferences } from "@/context/VisitorContext";
import { cn } from "@/lib/cn";

const ICON_MAP: Record<NavItem["iconName"], React.ComponentType<{ className?: string }>> = {
  home: Home,
  gamepad: Gamepad2,
  sparkles: Sparkles,
  book: BookOpen,
  film: Film,
  tv: Tv,
  clapperboard: Clapperboard,
  music: Music2,
  heart: Heart,
  message: MessageSquareQuote,
  notebook: NotebookPen,
  clock: Clock,
  bookmark: Bookmark,
  chart: BarChart3,
};

export function NavIcon({
  name,
  className,
}: {
  name: NavItem["iconName"];
  className?: string;
}) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}

const GROUPS: { key: NavItem["group"]; label: string }[] = [
  { key: "core", label: "Observatory" },
  { key: "collections", label: "Collections" },
  { key: "archive", label: "Chronicles & Data" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebarCollapsed } = useVisitorPreferences();

  return (
    <aside
      aria-label="Primary sidebar navigation"
      className={cn(
        "hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen shrink-0 border-r border-[#C084FC]/14 bg-[#090714]/88 backdrop-blur-xl transition-all duration-300 z-30",
        sidebarCollapsed ? "w-[78px]" : "w-[260px]"
      )}
    >
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-[#C084FC]/12">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2.5 overflow-hidden",
            sidebarCollapsed && "justify-center w-full"
          )}
          aria-label="MyVerse Home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] shadow-[0_0_20px_-4px_rgba(236,72,153,0.65)]">
            <Sparkles className="h-4 w-4 text-[#F5F3FF]" aria-hidden />
          </span>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <span className="font-display block text-base font-bold tracking-[0.14em] text-[#F5F3FF]">
                MYVERSE
              </span>
              <span className="block truncate text-[10px] uppercase tracking-[0.18em] text-[#C084FC]">
                Personal Universe
              </span>
            </div>
          )}
        </Link>

        {!sidebarCollapsed && (
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label="Collapse sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8278A8] hover:text-[#F5F3FF] hover:bg-[#25213B]/70 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {sidebarCollapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label="Expand sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8278A8] hover:text-[#F5F3FF] hover:bg-[#25213B]/70 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group.key);
          return (
            <div key={group.key} className="space-y-1">
              {!sidebarCollapsed && (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8278A8]">
                  {group.label}
                </p>
              )}
              {items.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200",
                      sidebarCollapsed && "justify-center px-0",
                      isActive
                        ? "bg-gradient-to-r from-[#522B91]/55 to-[#25213B]/80 text-[#F5F3FF] border border-[#C084FC]/30 shadow-[0_8px_24px_-12px_rgba(139,92,246,0.65)]"
                        : "text-[#B7AED4] border border-transparent hover:text-[#F5F3FF] hover:bg-[#17102C]/90 hover:border-[#C084FC]/14"
                    )}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-[#C084FC] to-[#EC4899]"
                        aria-hidden
                      />
                    )}
                    <NavIcon
                      name={item.iconName}
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive
                          ? "text-[#EC4899]"
                          : "text-[#8278A8] group-hover:text-[#C084FC]"
                      )}
                    />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer note */}
      <div className="border-t border-[#C084FC]/12 p-3">
        <div
          className={cn(
            "rounded-xl bg-[#17102C]/80 border border-[#C084FC]/14 px-3 py-2.5",
            sidebarCollapsed && "px-1 py-2 text-center"
          )}
        >
          {sidebarCollapsed ? (
            <span
              className="text-[10px] font-mono-tabular text-[#C084FC]"
              title="Phase 1 Preview"
            >
              P1
            </span>
          ) : (
            <>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#F5F3FF]">Phase 4 Build</span>
                <span className="rounded-full bg-[#522B91]/40 px-2 py-0.5 text-[10px] text-[#C084FC]">
                  Live Mode
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#8278A8] leading-snug">
                Public read-only universe. Single-owner administration protected by Supabase Auth &amp; RLS.
              </p>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
