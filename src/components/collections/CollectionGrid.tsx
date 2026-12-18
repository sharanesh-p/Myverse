import React from "react";
import { EntertainmentItem } from "@/types/universe";
import { MediaPosterCard } from "@/components/home/MediaPosterCard";

export function CollectionGrid({ items }: { items: EntertainmentItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {items.map((item) => (
        <MediaPosterCard key={item.id} item={item} />
      ))}
    </div>
  );
}
