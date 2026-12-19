"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { EntertainmentItem } from "@/types/universe";
import type { DataSourceMode } from "@/lib/repositories/universeRepository";
import { MediaStatusBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { RatingDisplay } from "@/components/ui/RatingDisplay";

interface SearchApiResponse {
  items: EntertainmentItem[];
  featured: EntertainmentItem[];
  source: DataSourceMode;
  hasSampleRows: boolean;
  error?: string;
}

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<EntertainmentItem[]>([]);
  const [source, setSource] = useState<DataSourceMode>("sample");
  const [hasSampleRows, setHasSampleRows] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal }
        );
        const payload = (await res.json()) as SearchApiResponse;
        setResults(payload.items ?? []);
        setSource(payload.source ?? "sample");
        setHasSampleRows(Boolean(payload.hasSampleRows));
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
          setSource("error");
        }
      } finally {
        setLoading(false);
      }
    }, query.trim() ? 140 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const showSampleBadge = source === "sample" || hasSampleRows;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global universe search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#090714]/82 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="relative z-10 w-full max-w-2xl rounded-2xl cosmic-glass-elevated overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-[#C084FC]/16 px-4 py-3.5">
              {loading ? (
                <Loader2
                  className="h-4 w-4 text-[#C084FC] shrink-0 animate-spin"
                  aria-hidden
                />
              ) : (
                <Search className="h-4 w-4 text-[#C084FC] shrink-0" aria-hidden />
              )}
              <input
                ref={inputRef}
                id="modal-universe-search"
                name="modal-universe-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search games, anime, cinema, books, moods, or genres..."
                aria-label="Search universe items"
                className="w-full bg-transparent text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:outline-none"
              />
              {showSampleBadge && (
                <StatusBadge
                  label={source === "sample" ? "Sample Index" : "Sample Seed"}
                  tone="sample"
                  className="hidden sm:inline-flex shrink-0"
                />
              )}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close search"
                className="rounded-lg p-1.5 text-[#8278A8] hover:text-[#F5F3FF] hover:bg-[#25213B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-2">
              <p className="px-2 pt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#8278A8]">
                {source === "error"
                  ? "Database Connection Issue"
                  : query.trim()
                    ? `${results.length} matching ${showSampleBadge ? "sample " : ""}${results.length === 1 ? "entry" : "entries"}`
                    : showSampleBadge
                      ? "Featured Sample Highlights"
                      : "Featured Highlights"}
              </p>

              {source === "error" ? (
                <div className="rounded-xl border border-[#EC4899]/25 bg-[#090714]/60 p-8 text-center">
                  <p className="text-sm font-medium text-[#F5F3FF]">
                    Unable to connect to MyVerse database
                  </p>
                  <p className="mt-1 text-xs text-[#8278A8]">
                    Check your Supabase configuration and try again.
                  </p>
                </div>
              ) : results.length === 0 && !loading ? (
                <div className="rounded-xl border border-[#C084FC]/12 bg-[#090714]/60 p-8 text-center">
                  <p className="text-sm font-medium text-[#F5F3FF]">
                    No matching entries found
                  </p>
                  <p className="mt-1 text-xs text-[#8278A8]">
                    Try searching for &ldquo;Astral&rdquo;, &ldquo;Sci-Fi&rdquo;, &ldquo;Anime&rdquo;, or &ldquo;Dreamy&rdquo;.
                  </p>
                </div>
              ) : (
                results.map((item) => (
                  <Link
                    key={item.id}
                    href={`/item/${item.slug}`}
                    onClick={handleClose}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-transparent bg-[#090714]/55 px-3.5 py-2.5 hover:border-[#C084FC]/28 hover:bg-[#25213B]/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium text-[#F5F3FF]">
                          {item.title}
                        </span>
                        {item.status && <MediaStatusBadge status={item.status} />}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#8278A8]">
                        {item.genres.join(" · ") || item.category}
                        {item.moodTags.length > 0 ? ` — ${item.moodTags.join(", ")}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      {item.personalRating > 0 && (
                        <RatingDisplay rating={item.personalRating} compact />
                      )}
                      <ArrowRight
                        className="h-4 w-4 text-[#8278A8] group-hover:text-[#C084FC] transition-colors"
                        aria-hidden
                      />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
