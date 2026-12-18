import React from "react";
import { EntertainmentItem } from "@/types/universe";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MediaPosterCard } from "./MediaPosterCard";

export function RecentlyAdded({
  items,
  isSample = true,
}: {
  items: EntertainmentItem[];
  isSample?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Recently added entries" className="space-y-4">
      <SectionHeader
        eyebrow="Fresh Signals"
        title="Recently Added"
        description={
          isSample
            ? "Newest sample entries logged into the universe timeline."
            : "Newest entries logged into the universe timeline."
        }
        href="/timeline"
        linkLabel="Open Timeline"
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
