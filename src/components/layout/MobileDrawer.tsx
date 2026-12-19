"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { NAV_ITEMS, NavItem } from "@/config/navigation";
import { NavIcon } from "./Sidebar";
import { cn } from "@/lib/cn";

const GROUPS: { key: NavItem["group"]; label: string }[] = [
  { key: "core", label: "Observatory" },
  { key: "collections", label: "Collections" },
  { key: "archive", label: "Chronicles & Data" },
];

export function MobileDrawer({
  open,
  onClose,
  adminSlot,
}: {
  open: boolean;
  onClose: () => void;
  adminSlot?: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#090714]/80 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-[290px] max-w-[84vw] flex-col border-r border-[#C084FC]/20 bg-[#090714] shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between px-4 border-b border-[#C084FC]/14">
              <Link
                href="/"
                onClick={onClose}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899]">
                  <Sparkles className="h-4 w-4 text-[#F5F3FF]" aria-hidden />
                </span>
                <div>
                  <span className="font-display block text-base font-bold tracking-[0.14em] text-[#F5F3FF]">
                    MYVERSE
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#C084FC]">
                    Personal Universe
                  </span>
                </div>
              </Link>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#B7AED4] hover:text-[#F5F3FF] hover:bg-[#25213B] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
              aria-label="Mobile navigation"
            >
              {GROUPS.map((group) => {
                const items = NAV_ITEMS.filter(
                  (item) => item.group === group.key
                );
                return (
                  <div key={group.key} className="space-y-1">
                    <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8278A8]">
                      {group.label}
                    </p>
                    {items.map((item) => {
                      const isActive =
                        item.href === "/"
                          ? pathname === "/"
                          : pathname.startsWith(item.href);

                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={onClose}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-gradient-to-r from-[#522B91]/60 to-[#25213B]/80 text-[#F5F3FF] border border-[#C084FC]/30"
                              : "text-[#B7AED4] hover:text-[#F5F3FF] hover:bg-[#17102C]"
                          )}
                        >
                          <NavIcon
                            name={item.iconName}
                            className={cn(
                              "h-4 w-4 shrink-0",
                              isActive ? "text-[#EC4899]" : "text-[#8278A8]"
                            )}
                          />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
            {adminSlot && (
              <div onClick={onClose}>{adminSlot}</div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
