import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function DramasSeriesContent() {
  const res = await fetchItemsByCategory("dramas-series");

  return (
    <CollectionExplorer
      category="dramas-series"
      title="Dramas & Series"
      subtitle="Serialized mysteries, regional dramas & multi-season arcs"
      description="Long-form character dramas and anthology mysteries logged with country of origin, seasons, and episode counts."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function DramasSeriesPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <DramasSeriesContent />
      </Suspense>
    </AppShell>
  );
}
