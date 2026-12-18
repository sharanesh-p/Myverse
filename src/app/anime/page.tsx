import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function AnimeContent() {
  const res = await fetchItemsByCategory("anime");

  return (
    <CollectionExplorer
      category="anime"
      title="Anime Constellation"
      subtitle="Seasonal arcs, studios & episode progress"
      description="Atmospheric originals, intricate thrillers, and starlit series documented with studio credits, episode milestones, and personal ratings."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function AnimePage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <AnimeContent />
      </Suspense>
    </AppShell>
  );
}
