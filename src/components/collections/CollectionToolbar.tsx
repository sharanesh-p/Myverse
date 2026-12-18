"use client";

import React from "react";
import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { cn } from "@/lib/cn";

export type SortOption = "recent" | "rating" | "year" | "alpha";
export type ViewMode = "grid" | "list";

export interface FilterSelectOption {
  id: string;
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}

interface CollectionToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filters: FilterSelectOption[];
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  resultCount: number;
  totalCount: number;
}

export function CollectionToolbar({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  filters,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onClearFilters,
  resultCount,
  totalCount,
}: CollectionToolbarProps) {
  return (
    <CosmicCard className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Scoped Search */}
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C084FC]"
            aria-hidden
          />
          <input
            id="collection-search-input"
            name="collection-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714]/75 py-2.5 pl-10 pr-9 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Sort + View Toggle */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="collection-sort-select"
              className="text-xs text-[#8278A8] whitespace-nowrap"
            >
              Sort by
            </label>
            <select
              id="collection-sort-select"
              name="collection-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none cursor-pointer"
            >
              <option value="recent">Recently Added</option>
              <option value="rating">Highest Rated</option>
              <option value="year">Release Year</option>
              <option value="alpha">Alphabetical A–Z</option>
            </select>
          </div>

          <div
            className="inline-flex items-center rounded-xl border border-[#C084FC]/20 bg-[#090714]/75 p-1"
            role="group"
            aria-label="Collection view layout"
          >
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer",
                viewMode === "grid"
                  ? "bg-[#522B91]/65 text-[#F5F3FF] border border-[#C084FC]/30"
                  : "text-[#8278A8] hover:text-[#F5F3FF]"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-[#522B91]/65 text-[#F5F3FF] border border-[#C084FC]/30"
                  : "text-[#8278A8] hover:text-[#F5F3FF]"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category-specific filters + Clear Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C084FC]/12">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
            Filters
          </span>

          {filters.map((filter) => (
            <div key={filter.id} className="flex items-center gap-1.5">
              <label htmlFor={filter.id} className="sr-only">
                {filter.label}
              </label>
              <select
                id={filter.id}
                name={filter.id}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                aria-label={filter.label}
                className="rounded-xl border border-[#C084FC]/18 bg-[#090714]/75 px-3 py-1.5 text-xs text-[#F5F3FF] focus:border-[#C084FC]/55 focus:outline-none cursor-pointer"
              >
                <option value="all">{filter.label}: All</option>
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs text-[#8278A8]">
            Showing {resultCount} of {totalCount}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/14 px-3 py-1.5 text-xs font-medium text-[#F9A8D4] hover:bg-[#EC4899]/24 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>
    </CosmicCard>
  );
}
