import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { FavoritesExplorer } from "@/components/special/FavoritesExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchFavoriteItems } from "@/lib/repositories/universeRepository";

async function FavoritesContent() {
  const res = await fetchFavoriteItems();

  return (
    <FavoritesExplorer
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function FavoritesPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <FavoritesContent />
      </Suspense>
    </AppShell>
  );
}
