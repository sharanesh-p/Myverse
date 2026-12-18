import { ArrowLeft, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function NotFoundPage() {
  return (
    <AppShell>
      <div className="py-12 flex justify-center">
        <CosmicCard
          elevated
          className="max-w-xl w-full p-8 sm:p-10 text-center space-y-5"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#522B91]/40 border border-[#C084FC]/30 text-[#EC4899]">
            <Sparkles className="h-6 w-6" aria-hidden />
          </div>

          <div className="flex justify-center">
            <StatusBadge label="404 · Lost In Orbit" tone="supernova" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
              Entry Not Found
            </h1>
            <p className="text-sm text-[#B7AED4] leading-relaxed">
              The story or universe coordinate you requested does not exist or
              has not been published yet.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <GlowButton href="/" variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span>Return to Observatory</span>
            </GlowButton>
          </div>
        </CosmicCard>
      </div>
    </AppShell>
  );
}
