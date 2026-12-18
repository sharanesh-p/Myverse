import React from "react";
import { EntertainmentItem } from "@/types/universe";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MediaPosterCard } from "./MediaPosterCard";

export function FeaturedItems({
  items,
  isSample = true,
}: {
  items: EntertainmentItem[];
  isSample?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Featured entertainment items" className="space-y-4">
      <SectionHeader
        eyebrow="Spotlight"
        title="Featured Entertainment Items"
        description={
          isSample
            ? "Standout sample entries spanning interactive RPGs, starlit anime, midnight cinema, and ambient soundtracks."
            : "Standout featured works spanning games, anime, cinema, and soundtracks."
        }
        href="/favorites"
        linkLabel="View Favorites"
        isSample={isSample}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {items.map((item) => (
          <MediaPosterCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
