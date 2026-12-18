import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StatisticsDashboard } from "@/components/special/StatisticsDashboard";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchStatisticsBundle } from "@/lib/repositories/universeRepository";

async function StatisticsContent() {
  const bundle = await fetchStatisticsBundle();

  return (
    <StatisticsDashboard
      stats={bundle.stats}
      categories={bundle.categories}
      statuses={bundle.statuses}
      source={bundle.source}
      hasSampleRows={bundle.hasSampleRows}
      error={bundle.error}
    />
  );
}

export default function StatisticsPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <StatisticsContent />
      </Suspense>
    </AppShell>
  );
}
