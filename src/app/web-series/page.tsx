import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function WebSeriesContent() {
  const res = await fetchItemsByCategory("web-series");

  return (
    <CollectionExplorer
      category="web-series"
      title="Web Series"
      subtitle="Serialized streaming arcs, seasonal mysteries & digital originals"
      description="Dedicated collection of multi-episode web series kept cleanly distinct from feature films and dramas."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function WebSeriesPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <WebSeriesContent />
      </Suspense>
    </AppShell>
  );
}
