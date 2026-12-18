import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function MangaBooksContent() {
  const res = await fetchItemsByCategory("manga-books");

  return (
    <CollectionExplorer
      category="manga-books"
      title="Manga & Books"
      subtitle="Illustrated panels, light novels & literary worlds"
      description="Stories read late into the night across manga volumes, speculative light novels, and science fiction books."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function MangaBooksPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <MangaBooksContent />
      </Suspense>
    </AppShell>
  );
}
