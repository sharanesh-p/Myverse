import { connection } from "next/server";
import { OWNER_CONFIG } from "@/config/owner";
import { requireOwnerPage } from "@/lib/auth/ownerGuard";
import { hydrateMediaItems } from "@/lib/repositories/mediaHydration";
import {
  DbDiaryEntryRow,
  DbMediaItemRow,
  DbOwnerProfileRow,
  mapDbDiaryEntryToDomain,
  mapDbOwnerProfileToDomain,
} from "@/lib/supabase/mappers";
import {
  DiaryEntry,
  EntertainmentItem,
  MediaCategory,
  OwnerProfile,
} from "@/types/universe";

export interface AdminDashboardBundle {
  ownerEmail: string;
  mediaItems: EntertainmentItem[];
  diaryEntries: DiaryEntry[];
  ownerProfile: OwnerProfile;
  counts: {
    totalMedia: number;
    publishedMedia: number;
    draftMedia: number;
    favorites: number;
    featured: number;
    sampleMedia: number;
    realMedia: number;
    diaryEntries: number;
  };
}

export async function fetchAdminDashboardBundle(): Promise<AdminDashboardBundle> {
  await connection();
  const { user, supabase } = await requireOwnerPage();

  const [mediaRes, diaryRes, profileRes] = await Promise.all([
    supabase
      .from("media_items")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("diary_entries")
      .select("*, media_items(category)")
      .order("entry_date", { ascending: false }),
    supabase
      .from("owner_profile")
      .select("*")
      .eq("id", "primary")
      .maybeSingle(),
  ]);

  if (mediaRes.error) {
    throw new Error(`Failed to load media items: ${mediaRes.error.message}`);
  }
  if (diaryRes.error) {
    throw new Error(`Failed to load diary entries: ${diaryRes.error.message}`);
  }
  if (profileRes.error) {
    throw new Error(
      `Failed to load owner profile: ${profileRes.error.message}`
    );
  }

  const mediaItems = await hydrateMediaItems(
    supabase,
    (mediaRes.data ?? []) as DbMediaItemRow[],
    { includePrivate: true }
  );

  type DiaryJoinRow = DbDiaryEntryRow & {
    media_items?: { category: MediaCategory } | null;
  };

  const diaryEntries = ((diaryRes.data ?? []) as DiaryJoinRow[]).map((row) =>
    mapDbDiaryEntryToDomain(row, row.media_items?.category)
  );

  const ownerProfile = profileRes.data
    ? mapDbOwnerProfileToDomain(profileRes.data as DbOwnerProfileRow)
    : OWNER_CONFIG;

  return {
    ownerEmail: user.email ?? "Owner",
    mediaItems,
    diaryEntries,
    ownerProfile,
    counts: {
      totalMedia: mediaItems.length,
      publishedMedia: mediaItems.filter((i) => i.isPublished).length,
      draftMedia: mediaItems.filter((i) => !i.isPublished).length,
      favorites: mediaItems.filter((i) => i.isFavorite).length,
      featured: mediaItems.filter((i) => i.isFeatured).length,
      sampleMedia: mediaItems.filter((i) => i.isSampleData).length,
      realMedia: mediaItems.filter((i) => !i.isSampleData).length,
      diaryEntries: diaryEntries.length,
    },
  };
}
