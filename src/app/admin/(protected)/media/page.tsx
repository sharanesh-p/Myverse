import { Suspense } from "react";
import { fetchAdminDashboardBundle } from "@/lib/repositories/adminRepository";
import { MediaManager } from "@/components/admin/MediaManager";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";

async function AdminMediaContent() {
  const bundle = await fetchAdminDashboardBundle();
  return <MediaManager initialItems={bundle.mediaItems} />;
}

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<CosmicPageSkeleton />}>
      <AdminMediaContent />
    </Suspense>
  );
}
