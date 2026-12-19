import { Suspense } from "react";
import { fetchAdminDashboardBundle } from "@/lib/repositories/adminRepository";
import { CharactersManager } from "@/components/admin/CharactersManager";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";

async function AdminCharactersContent() {
  const bundle = await fetchAdminDashboardBundle();
  return (
    <CharactersManager
      initialCharacters={bundle.characters}
      animeOptions={bundle.animeOptions}
    />
  );
}

export default function AdminCharactersPage() {
  return (
    <Suspense fallback={<CosmicPageSkeleton />}>
      <AdminCharactersContent />
    </Suspense>
  );
}
