import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function DramasContent() {
  const res = await fetchItemsByCategory("dramas");

  return (
    <CollectionExplorer
      category="dramas"
      title="Dramas"
      subtitle="Heartfelt television stories & atmospheric character arcs"
      description="Dedicated shelf for memorable television dramas curated alongside their cover artwork."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function DramasPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <DramasContent />
      </Suspense>
    </AppShell>
  );
}
