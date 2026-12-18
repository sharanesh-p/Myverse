import { Suspense } from "react";
import { fetchAdminDashboardBundle } from "@/lib/repositories/adminRepository";
import { OwnerProfileForm } from "@/components/admin/OwnerProfileForm";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";

async function AdminProfileContent() {
  const bundle = await fetchAdminDashboardBundle();
  return <OwnerProfileForm initialProfile={bundle.ownerProfile} />;
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<CosmicPageSkeleton />}>
      <AdminProfileContent />
    </Suspense>
  );
}
