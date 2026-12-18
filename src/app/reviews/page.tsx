import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ReviewsExplorer } from "@/components/special/ReviewsExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchReviewedItems } from "@/lib/repositories/universeRepository";

async function ReviewsContent() {
  const res = await fetchReviewedItems();

  return (
    <ReviewsExplorer
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function ReviewsPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <ReviewsContent />
      </Suspense>
    </AppShell>
  );
}
