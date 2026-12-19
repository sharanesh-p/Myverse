import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CharacterUniverseExplorer } from "@/components/special/CharacterUniverseExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchCharacterUniverse } from "@/lib/repositories/universeRepository";

async function CharacterUniverseContent() {
  const bundle = await fetchCharacterUniverse();

  return (
    <CharacterUniverseExplorer
      entries={bundle.entries}
      animeOptions={bundle.animeOptions}
      totalQuotes={bundle.totalQuotes}
      source={bundle.source}
      hasSampleRows={bundle.hasSampleRows}
      error={bundle.error}
    />
  );
}

export default function CharacterUniversePage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <CharacterUniverseContent />
      </Suspense>
    </AppShell>
  );
}
