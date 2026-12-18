import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function GamingContent() {
  const res = await fetchItemsByCategory("gaming");

  return (
    <CollectionExplorer
      category="gaming"
      title="Gaming Universe"
      subtitle="Interactive worlds, completion logs & platform telemetry"
      description="A curated archive of tactical RPGs, indie journeys, and sci-fi worlds—complete with platform notes, hours played, and personal reflections."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function GamingPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <GamingContent />
      </Suspense>
    </AppShell>
  );
}
