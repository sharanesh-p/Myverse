import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function MoviesContent() {
  const res = await fetchItemsByCategory("movies");

  return (
    <CollectionExplorer
      category="movies"
      title="Movies & Cinema"
      subtitle="Midnight screenings, directors & visual storytelling"
      description="Feature films and animated cinema selected for unforgettable cinematography, atmosphere, and pacing."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function MoviesPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <MoviesContent />
      </Suspense>
    </AppShell>
  );
}
