import React from "react";
import { SearchX, RotateCcw } from "lucide-react";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";

export function EmptyFilterState({
  title = "No matching entries found",
  description = "No sample entries match your active search or metadata filters.",
  onReset,
}: {
  title?: string;
  description?: string;
  onReset: () => void;
}) {
  return (
    <CosmicCard className="p-8 sm:p-12 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#522B91]/35 border border-[#C084FC]/25 text-[#C084FC]">
        <SearchX className="h-6 w-6" aria-hidden />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="font-display text-lg font-semibold text-[#F5F3FF]">
          {title}
        </h3>
        <p className="text-sm text-[#B7AED4] leading-relaxed">{description}</p>
      </div>
      <div className="pt-1">
        <GlowButton variant="secondary" size="md" onClick={onReset}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          <span>Clear Filters</span>
        </GlowButton>
      </div>
    </CosmicCard>
  );
}
