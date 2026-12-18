import { Suspense } from "react";
import { StageOrchestrator } from "@/components/intro/StageOrchestrator";
import { fetchHomeBundle } from "@/lib/repositories/universeRepository";

async function HomeContent() {
  const homeData = await fetchHomeBundle();
  return <StageOrchestrator homeData={homeData} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen w-full bg-[#090714] flex items-center justify-center"
          aria-busy="true"
          aria-label="Loading MyVerse"
        >
          <div className="h-9 w-9 rounded-full border-2 border-[#8B5CF6]/30 border-t-[#EC4899] animate-spin" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
