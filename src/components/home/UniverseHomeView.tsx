import React from "react";
import type { HomeDataBundle } from "@/lib/repositories/universeRepository";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import { WelcomeBanner } from "./WelcomeBanner";
import { OwnerProfileCard } from "./OwnerProfileCard";
import { GlobalSearchBar } from "./GlobalSearchBar";
import { StatsOverview } from "./StatsOverview";
import { CurrentlyActive } from "./CurrentlyActive";
import { FeaturedItems } from "./FeaturedItems";
import { RecentlyAdded } from "./RecentlyAdded";
import { FavoriteCollections } from "./FavoriteCollections";
import { LatestDiary } from "./LatestDiary";

export function UniverseHomeView({ data }: { data: HomeDataBundle }) {
  const isSample = data.source === "sample" || data.hasSampleRows;

  return (
    <div className="space-y-10 pb-10">
      <WelcomeBanner source={data.source} hasSampleRows={data.hasSampleRows} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <OwnerProfileCard owner={data.owner} />
        </div>
        <div className="lg:col-span-5">
          <GlobalSearchBar
            items={data.allItems}
            source={data.source}
            hasSampleRows={data.hasSampleRows}
          />
        </div>
      </div>

      {data.source === "error" ? (
        <DataStateNotice variant="error" description={data.error} />
      ) : data.allItems.length === 0 ? (
        <DataStateNotice
          variant="empty"
          title="Your MyVerse database is connected"
          description="No published entertainment entries have been added yet. Run supabase/03_seed_sample.sql for preview data or add real entries in Phase 4."
        />
      ) : (
        <>
          <StatsOverview stats={data.stats} />

          <CurrentlyActive
            playing={data.playing}
            watching={data.watching}
            isSample={isSample}
          />

          <FeaturedItems items={data.featured} isSample={isSample} />

          <RecentlyAdded items={data.recentlyAdded} isSample={isSample} />

          <FavoriteCollections
            collections={data.collections}
            isSample={isSample}
          />

          <LatestDiary entries={data.diaryEntries} isSample={isSample} />
        </>
      )}
    </div>
  );
}
