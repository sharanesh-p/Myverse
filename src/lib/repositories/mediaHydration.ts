import type { SupabaseClient } from "@supabase/supabase-js";
import { MUSIC_AUDIO_BUCKET } from "@/lib/audio/audioConfig";
import {
  DbAnimeCharacterRow,
  DbMediaItemRow,
  mapDbAnimeCharactersToDomain,
  mapDbMediaItemToDomain,
} from "@/lib/supabase/mappers";
import {
  AnimeCharacter,
  EntertainmentItem,
  RelatedAnimeSummary,
} from "@/types/universe";

export interface HydrateMediaOptions {
  /**
   * True only for authenticated admin bundles: exposes raw `audioPath`,
   * includes unpublished draft anime relations, and signs draft music previews.
   */
  includePrivate?: boolean;
}

export async function hydrateMediaItems(
  supabase: SupabaseClient,
  rows: DbMediaItemRow[],
  options: HydrateMediaOptions = {}
): Promise<EntertainmentItem[]> {
  if (rows.length === 0) return [];

  const includePrivate = Boolean(options.includePrivate);

  const animeIds = rows
    .filter((r) => r.category === "anime")
    .map((r) => r.id);

  const relatedAnimeIds = Array.from(
    new Set(
      rows
        .filter((r) => r.category === "manga" && r.related_anime_id)
        .map((r) => r.related_anime_id as string)
    )
  );

  const musicRowsWithAudio = rows.filter(
    (r) =>
      r.category === "music" &&
      typeof r.audio_path === "string" &&
      r.audio_path.trim().length > 0 &&
      (includePrivate || r.is_published)
  );

  // Batch fetch anime characters+quotes, related anime summaries, and signed audio URLs in parallel
  const [charsRes, relatedRes, signedUrls] = await Promise.all([
    animeIds.length > 0
      ? supabase
          .from("anime_characters")
          .select("*, character_quotes(*)")
          .in("anime_id", animeIds)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    relatedAnimeIds.length > 0
      ? (() => {
          let q = supabase
            .from("media_items")
            .select("id, slug, title, cover_url, is_published")
            .eq("category", "anime")
            .in("id", relatedAnimeIds);
          if (!includePrivate) {
            q = q.eq("is_published", true);
          }
          return q;
        })()
      : Promise.resolve({ data: [], error: null }),
    musicRowsWithAudio.length > 0
      ? Promise.all(
          musicRowsWithAudio.map(async (row) => {
            const audioPath = row.audio_path as string;
            const { data, error } = await supabase.storage
              .from(MUSIC_AUDIO_BUCKET)
              .createSignedUrl(audioPath, 3600);
            if (error || !data?.signedUrl) {
              return { id: row.id, signedUrl: undefined };
            }
            return { id: row.id, signedUrl: data.signedUrl };
          })
        )
      : Promise.resolve([]),
  ]);

  const animeFocusById = new Map<string, Record<string, string>>();
  for (const row of rows) {
    if (
      row.category === "anime" &&
      row.metadata &&
      typeof row.metadata.characterFocus === "object" &&
      row.metadata.characterFocus !== null
    ) {
      animeFocusById.set(
        row.id,
        row.metadata.characterFocus as Record<string, string>
      );
    }
  }

  const charsByAnimeId = new Map<string, AnimeCharacter[]>();
  if (!charsRes.error && Array.isArray(charsRes.data)) {
    const groupedRows = new Map<string, DbAnimeCharacterRow[]>();
    for (const cRow of charsRes.data as DbAnimeCharacterRow[]) {
      const list = groupedRows.get(cRow.anime_id) ?? [];
      list.push(cRow);
      groupedRows.set(cRow.anime_id, list);
    }
    for (const [aId, list] of groupedRows.entries()) {
      charsByAnimeId.set(
        aId,
        mapDbAnimeCharactersToDomain(list, animeFocusById.get(aId))
      );
    }
  }

  const relatedById = new Map<string, RelatedAnimeSummary>();
  if (!relatedRes.error && Array.isArray(relatedRes.data)) {
    for (const rel of relatedRes.data as {
      id: string;
      slug: string;
      title: string;
      cover_url: string;
    }[]) {
      relatedById.set(rel.id, {
        id: rel.id,
        slug: rel.slug,
        title: rel.title,
        coverImage: rel.cover_url,
      });
    }
  }

  const audioUrlById = new Map<string, string>();
  for (const entry of signedUrls) {
    if (entry.signedUrl) {
      audioUrlById.set(entry.id, entry.signedUrl);
    }
  }

  return rows.map((row) =>
    mapDbMediaItemToDomain(row, {
      characters:
        row.category === "anime" ? (charsByAnimeId.get(row.id) ?? []) : undefined,
      relatedAnime:
        row.category === "manga" && row.related_anime_id
          ? relatedById.get(row.related_anime_id)
          : undefined,
      audioUrl: audioUrlById.get(row.id),
      includePrivateAudioPath: includePrivate,
    })
  );
}
