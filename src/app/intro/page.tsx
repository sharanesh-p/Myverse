import { Suspense } from "react";
import { PersonalIntro } from "@/components/intro/PersonalIntro";
import { fetchOwnerProfile } from "@/lib/repositories/universeRepository";

async function IntroContent() {
  const ownerRes = await fetchOwnerProfile();
  return <PersonalIntro owner={ownerRes.data} />;
}

export default function IntroPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen w-full bg-[#090714] flex items-center justify-center"
          aria-busy="true"
          aria-label="Loading Personal Intro"
        >
          <div className="h-9 w-9 rounded-full border-2 border-[#8B5CF6]/30 border-t-[#EC4899] animate-spin" />
        </div>
      }
    >
      <IntroContent />
    </Suspense>
  );
}
