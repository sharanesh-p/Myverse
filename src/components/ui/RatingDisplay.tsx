import React from "react";
import { Star } from "lucide-react";

export function RatingDisplay({
  rating,
  compact = false,
}: {
  rating: number;
  compact?: boolean;
}) {
  if (rating <= 0) {
    return (
      <div
        className="inline-flex items-center gap-1 rounded-lg bg-[#090714]/75 border border-[#C084FC]/18 px-2 py-0.5 text-xs"
        aria-label="Not yet rated"
      >
        <Star className="h-3.5 w-3.5 text-[#8278A8]" aria-hidden />
        <span className="font-mono-tabular font-medium text-[#B7AED4]">
          TBA
        </span>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg bg-[#090714]/75 border border-[#C084FC]/20 px-2 py-0.5 text-xs"
      aria-label={`Personal rating ${rating.toFixed(1)} out of 10`}
    >
      <Star className="h-3.5 w-3.5 fill-[#EC4899] text-[#EC4899]" aria-hidden />
      <span className="font-mono-tabular font-semibold text-[#F5F3FF]">
        {rating.toFixed(1)}
      </span>
      {!compact && <span className="text-[#8278A8]">/10</span>}
    </div>
  );
}
