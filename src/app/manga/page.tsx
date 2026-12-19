import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function MangaContent() {
  const res = await fetchItemsByCategory("manga");

  return (
    <CollectionExplorer
      category="manga"
      title="Manga Library"
      subtitle="Illustrated chapters, panel artistry & anime adaptations"
      description="Standalone manga worlds preserved independently, with direct links when an entry shares a connected anime adaptation."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function MangaPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <MangaContent />
      </Suspense>
    </AppShell>
  );
}
