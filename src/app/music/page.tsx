import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CollectionExplorer } from "@/components/collections/CollectionExplorer";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { fetchItemsByCategory } from "@/lib/repositories/universeRepository";

async function MusicContent() {
  const res = await fetchItemsByCategory("music");

  return (
    <CollectionExplorer
      category="music"
      title="Music & Soundtracks"
      subtitle="Albums, anime OSTs & late-night soundscapes"
      description="Ambient synth albums, game soundtracks, and nocturnal EPs that anchor specific moments and creative sessions."
      items={res.data}
      source={res.source}
      hasSampleRows={res.hasSampleRows}
      error={res.error}
    />
  );
}

export default function MusicPage() {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <MusicContent />
      </Suspense>
    </AppShell>
  );
}
