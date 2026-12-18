import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { WishlistExplorer } from "@/components/special/WishlistExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchWishlistItems } from "@/lib/repositories/universeRepository";

async function WishlistContent() {
  const res = await fetchWishlistItems();

  return (
    <WishlistExplorer
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function WishlistPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <WishlistContent />
      </Suspense>
    </AppShell>
  );
}
