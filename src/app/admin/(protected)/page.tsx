import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Heart,
  Layers,
  NotebookPen,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { fetchAdminDashboardBundle } from "@/lib/repositories/adminRepository";
import { getCategoryLabel } from "@/lib/universeFormatters";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";

async function AdminOverviewContent() {
  const bundle = await fetchAdminDashboardBundle();
  const { counts, mediaItems, ownerProfile } = bundle;

  const kpis = [
    {
      label: "Total Media",
      value: counts.totalMedia,
      hint: `${counts.publishedMedia} published · ${counts.draftMedia} drafts`,
      icon: Layers,
    },
    {
      label: "Anime Characters",
      value: counts.characters,
      hint: `${counts.quotes} saved quotes`,
      icon: Users,
    },
    {
      label: "Favorites & Featured",
      value: counts.favorites,
      hint: `${counts.featured} homepage spotlights`,
      icon: Heart,
    },
    {
      label: "Diary Notes",
      value: counts.diaryEntries,
      hint: `${counts.realMedia} owner · ${counts.sampleMedia} sample media`,
      icon: NotebookPen,
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#EC4899]/18 blur-3xl"
          aria-hidden
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="Owner Dashboard" tone="supernova" />
              {ownerProfile.isPlaceholder && (
                <StatusBadge label="Profile Placeholder Active" tone="sample" />
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F3FF]">
              Welcome back, {ownerProfile.name}
            </h1>
            <p className="text-sm text-[#B7AED4] leading-relaxed">
              Manage published collections, draft entries, diary memories,
              cover uploads, and your public curator identity from one private
              sanctuary.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <GlowButton href="/" variant="ghost" size="md" className="border border-[#C084FC]/30">
              <ExternalLink className="h-4 w-4 text-[#C084FC]" aria-hidden />
              <span>View Public Website</span>
            </GlowButton>
            <GlowButton href="/admin/media" variant="primary" size="md">
              <Layers className="h-4 w-4" aria-hidden />
              <span>Manage Media</span>
            </GlowButton>
            <GlowButton href="/admin/characters" variant="secondary" size="md">
              <Users className="h-4 w-4" aria-hidden />
              <span>Manage Characters</span>
            </GlowButton>
          </div>
        </div>
      </CosmicCard>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <CosmicCard key={kpi.label} className="p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#B7AED4]">
                <span>{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#C084FC]" aria-hidden />
              </div>
              <p className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
                {kpi.value}
              </p>
              <p className="text-[11px] text-[#8278A8]">{kpi.hint}</p>
            </CosmicCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link href="/admin/media" className="group block">
          <CosmicCard interactive className="h-full p-6 space-y-3">
            <Layers className="h-5 w-5 text-[#EC4899]" aria-hidden />
            <h2 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC]">
              Media Library
            </h2>
            <p className="text-xs sm:text-sm text-[#B7AED4]">
              Create, edit, delete, upload cover art, and toggle Draft vs
              Published visibility.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C084FC]">
              Open Media Manager <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </CosmicCard>
        </Link>

        <Link href="/admin/characters" className="group block">
          <CosmicCard interactive className="h-full p-6 space-y-3">
            <Users className="h-5 w-5 text-[#EC4899]" aria-hidden />
            <h2 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC]">
              Characters
            </h2>
            <p className="text-xs sm:text-sm text-[#B7AED4]">
              Manage favourite anime characters, portrait framing, associated
              anime, and quotes.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C084FC]">
              Open Characters Manager <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </CosmicCard>
        </Link>

        <Link href="/admin/diary" className="group block">
          <CosmicCard interactive className="h-full p-6 space-y-3">
            <NotebookPen className="h-5 w-5 text-[#C084FC]" aria-hidden />
            <h2 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC]">
              Diary Notes
            </h2>
            <p className="text-xs sm:text-sm text-[#B7AED4]">
              Log dated reflections, link them to media entries, and attach
              images.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C084FC]">
              Open Diary Manager <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </CosmicCard>
        </Link>

        <Link href="/admin/profile" className="group block">
          <CosmicCard interactive className="h-full p-6 space-y-3">
            <UserCog className="h-5 w-5 text-[#8B5CF6]" aria-hidden />
            <h2 className="font-display text-lg font-semibold text-[#F5F3FF] group-hover:text-[#C084FC]">
              Owner Profile
            </h2>
            <p className="text-xs sm:text-sm text-[#B7AED4]">
              Update your real name, portrait image, bio, headline, and favorite
              quote.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C084FC]">
              Edit Profile <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </CosmicCard>
        </Link>
      </div>

      {/* Recent Entries Preview */}
      <CosmicCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#EC4899]" aria-hidden />
            <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
              Recent Media Entries
            </h2>
          </div>
          <Link
            href="/admin/media"
            className="text-xs font-medium text-[#C084FC] hover:text-[#F5F3FF]"
          >
            View all →
          </Link>
        </div>

        <div className="space-y-2">
          {mediaItems.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#090714]/60 border border-[#C084FC]/14 px-4 py-2.5 text-xs sm:text-sm"
            >
              <div className="min-w-0 flex items-center gap-2.5">
                <span className="font-medium text-[#F5F3FF] truncate">
                  {item.title}
                </span>
                <StatusBadge
                  label={item.isPublished ? "Published" : "Draft"}
                  tone={item.isPublished ? "starlight" : "neutral"}
                />
              </div>
              <span className="text-xs text-[#8278A8] shrink-0">
                {getCategoryLabel(item.category)}
              </span>
            </div>
          ))}
        </div>
      </CosmicCard>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<CosmicPageSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
