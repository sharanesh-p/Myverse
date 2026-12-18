import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { DiaryExplorer } from "@/components/special/DiaryExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import {
  fetchAllDiaryEntries,
  fetchAllItems,
} from "@/lib/repositories/universeRepository";
import { EntertainmentItem } from "@/types/universe";

async function DiaryContent() {
  const [diaryRes, itemsRes] = await Promise.all([
    fetchAllDiaryEntries(),
    fetchAllItems(),
  ]);

  const itemsById: Record<string, EntertainmentItem> = {};
  for (const item of itemsRes.data) {
    itemsById[item.id] = item;
  }

  return (
    <DiaryExplorer
      entries={diaryRes.data}
      itemsById={itemsById}
      source={diaryRes.source}
      hasSampleRows={diaryRes.hasSampleRows}
      error={diaryRes.error}
    />
  );
}

export default function DiaryPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <DiaryContent />
      </Suspense>
    </AppShell>
  );
}
