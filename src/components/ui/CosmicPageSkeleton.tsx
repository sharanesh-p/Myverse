import React from "react";

export function CosmicPageSkeleton() {
  return (
    <div
      className="space-y-6 pb-10 animate-pulse"
      aria-busy="true"
      aria-label="Loading universe content"
    >
      <div className="h-48 rounded-2xl border border-[#C084FC]/14 bg-[#17102C]/65" />
      <div className="h-24 rounded-2xl border border-[#C084FC]/14 bg-[#17102C]/55" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-80 rounded-2xl border border-[#C084FC]/14 bg-[#17102C]/50"
          />
        ))}
      </div>
    </div>
  );
}
