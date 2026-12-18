import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { TimelineExplorer } from "@/components/special/TimelineExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchTimelineItems } from "@/lib/repositories/universeRepository";

async function TimelineContent() {
  const res = await fetchTimelineItems();

  return (
    <TimelineExplorer
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function TimelinePage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <TimelineContent />
      </Suspense>
    </AppShell>
  );
}
