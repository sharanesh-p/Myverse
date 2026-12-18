import { Suspense } from "react";
import { fetchAdminDashboardBundle } from "@/lib/repositories/adminRepository";
import { DiaryManager } from "@/components/admin/DiaryManager";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";

async function AdminDiaryContent() {
  const bundle = await fetchAdminDashboardBundle();
  return (
    <DiaryManager
      initialEntries={bundle.diaryEntries}
      mediaItems={bundle.mediaItems}
    />
  );
}

export default function AdminDiaryPage() {
  return (
    <Suspense fallback={<CosmicPageSkeleton />}>
      <AdminDiaryContent />
    </Suspense>
  );
}
