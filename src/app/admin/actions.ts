"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { OWNER_CONFIG } from "@/config/owner";
import {
  isAuthorizedOwnerUser,
  OwnerAuthorizationError,
  requireOwnerAction,
} from "@/lib/auth/ownerGuard";
import {
  MUSIC_AUDIO_BUCKET,
  validateAudioDescriptor,
} from "@/lib/audio/audioConfig";
import {
  getAdminOwnerUserId,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isLegacyCategory } from "@/lib/universeFormatters";
import {
  AnimeCharacterInput,
  validateDiaryInput,
  validateMediaItemInput,
  validateOwnerProfileInput,
  validateStandaloneCharacterInput,
  validateUuid,
  ValidationError,
} from "@/lib/validation/adminSchemas";

export interface ActionResult {
  ok: boolean;
  message: string;
}

export interface SignedAudioUploadResult {
  ok: boolean;
  message?: string;
  path?: string;
  token?: string;
  mimeType?: string;
}

export interface AudioPreviewResult {
  ok: boolean;
  signedUrl?: string;
  message?: string;
}

function revalidateUniversePaths(extraPaths: string[] = []) {
  const paths = [
    "/",
    "/intro",
    "/gaming",
    "/anime",
    "/manga",
    "/web-series",
    "/dramas",
    "/music",
    "/characters",
    "/diary",
    "/timeline",
    "/wishlist",
    "/statistics",
    "/admin",
    "/admin/media",
    "/admin/characters",
    "/admin/diary",
    "/admin/profile",
    ...extraPaths,
  ];
  for (const p of paths) {
    revalidatePath(p);
  }
}

function handleActionError(err: unknown): ActionResult {
  if (err instanceof OwnerAuthorizationError || err instanceof ValidationError) {
    return { ok: false, message: err.message };
  }
  if (err instanceof Error) {
    return { ok: false, message: err.message };
  }
  return { ok: false, message: "An unexpected error occurred." };
}

async function syncCharacterQuotes(
  supabase: SupabaseClient,
  characterId: string,
  quotes: AnimeCharacterInput["quotes"]
) {
  const { data: existingQuotes, error: fetchErr } = await supabase
    .from("character_quotes")
    .select("id")
    .eq("character_id", characterId);

  if (fetchErr) {
    throw new Error(`Failed to inspect character quotes: ${fetchErr.message}`);
  }

  const existingIds = new Set(
    ((existingQuotes ?? []) as { id: string }[]).map((q) => q.id)
  );
  const keptIds = new Set(
    quotes.map((q) => q.id).filter((id): id is string => Boolean(id && existingIds.has(id)))
  );

  const deletedIds = Array.from(existingIds).filter((id) => !keptIds.has(id));
  if (deletedIds.length > 0) {
    const { error: delErr } = await supabase
      .from("character_quotes")
      .delete()
      .in("id", deletedIds)
      .eq("character_id", characterId);
    if (delErr) {
      throw new Error(`Failed to remove quotes: ${delErr.message}`);
    }
  }

  for (let qi = 0; qi < quotes.length; qi += 1) {
    const q = quotes[qi];
    if (q.id && existingIds.has(q.id)) {
      const { error: updErr } = await supabase
        .from("character_quotes")
        .update({
          quote_text: q.quoteText,
          sort_order: qi,
        })
        .eq("id", q.id)
        .eq("character_id", characterId);
      if (updErr) {
        throw new Error(`Failed to update quote: ${updErr.message}`);
      }
    } else {
      const { error: insErr } = await supabase.from("character_quotes").insert({
        character_id: characterId,
        quote_text: q.quoteText,
        sort_order: qi,
      });
      if (insErr) {
        throw new Error(`Failed to add quote: ${insErr.message}`);
      }
    }
  }
}

async function updateAnimeCharacterFocusMetadata(
  supabase: SupabaseClient,
  animeId: string,
  characterId: string,
  imagePosition: string | null
) {
  const { data: animeRow } = await supabase
    .from("media_items")
    .select("metadata")
    .eq("id", animeId)
    .maybeSingle();

  if (!animeRow) return;

  const existingMeta =
    animeRow.metadata && typeof animeRow.metadata === "object"
      ? { ...(animeRow.metadata as Record<string, unknown>) }
      : {};

  const existingFocus =
    existingMeta.characterFocus &&
    typeof existingMeta.characterFocus === "object"
      ? { ...(existingMeta.characterFocus as Record<string, string>) }
      : {};

  if (imagePosition === null) {
    delete existingFocus[characterId];
  } else {
    existingFocus[characterId] = imagePosition;
  }

  existingMeta.characterFocus = existingFocus;

  await supabase
    .from("media_items")
    .update({ metadata: existingMeta })
    .eq("id", animeId);
}

async function cleanupUnusedAudioObject(
  supabase: SupabaseClient,
  audioPath: string | null | undefined,
  excludingItemId?: string
) {
  if (!audioPath) return;

  let query = supabase
    .from("media_items")
    .select("id", { count: "exact", head: true })
    .eq("audio_path", audioPath);

  if (excludingItemId) {
    query = query.neq("id", excludingItemId);
  }

  const { count, error } = await query;
  if (!error && (count ?? 0) === 0) {
    await supabase.storage.from(MUSIC_AUDIO_BUCKET).remove([audioPath]);
  }
}

export async function signInOwnerAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured() || !getAdminOwnerUserId()) {
    return {
      ok: false,
      message:
        "Owner authentication is not configured on the server (missing Supabase or ADMIN_OWNER_USER_ID).",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, message: "Email and password are required." };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      message: error?.message ?? "Invalid email or password.",
    };
  }

  if (!isAuthorizedOwnerUser(data.user)) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "Unauthorized: this account is not the configured MyVerse owner.",
    };
  }

  revalidatePath("/admin");
  redirect("/admin");
}

export async function signOutOwnerAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/admin");
  redirect("/admin/login");
}

export async function createMusicAudioUploadUrlAction(input: {
  fileName: string;
  mimeType: string;
  fileSize: number;
}): Promise<SignedAudioUploadResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const check = validateAudioDescriptor(
      input.fileName,
      input.mimeType,
      input.fileSize
    );

    if (!check.ok) {
      return { ok: false, message: check.error };
    }

    const { mimeType, extension, safeBaseName } = check.data;
    const objectPath = `tracks/${Date.now()}-${safeBaseName}.${extension}`;

    const { data, error } = await supabase.storage
      .from(MUSIC_AUDIO_BUCKET)
      .createSignedUploadUrl(objectPath);

    if (error || !data?.token || !data?.path) {
      return {
        ok: false,
        message: error?.message ?? "Unable to prepare audio upload.",
      };
    }

    return {
      ok: true,
      path: data.path,
      token: data.token,
      mimeType,
    };
  } catch (err) {
    const mapped = handleActionError(err);
    return { ok: false, message: mapped.message };
  }
}

export async function getOwnerAudioPreviewUrlAction(
  audioPath: string
): Promise<AudioPreviewResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const clean = audioPath.trim();
    if (!clean || clean.startsWith("/") || /^https?:\/\//i.test(clean) || clean.includes("..")) {
      return { ok: false, message: "Invalid audio path." };
    }

    const { data, error } = await supabase.storage
      .from(MUSIC_AUDIO_BUCKET)
      .createSignedUrl(clean, 3600);

    if (error || !data?.signedUrl) {
      return {
        ok: false,
        message: error?.message ?? "Unable to sign audio preview URL.",
      };
    }

    return { ok: true, signedUrl: data.signedUrl };
  } catch (err) {
    const mapped = handleActionError(err);
    return { ok: false, message: mapped.message };
  }
}

export async function createMediaItemAction(
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const { item } = validateMediaItemInput(rawInput);

    if (item.category === "manga" && item.related_anime_id) {
      const { data: animeRow, error: animeErr } = await supabase
        .from("media_items")
        .select("id")
        .eq("id", item.related_anime_id)
        .eq("category", "anime")
        .maybeSingle();

      if (animeErr || !animeRow) {
        return {
          ok: false,
          message: "Selected related anime entry does not exist.",
        };
      }
    }

    const { data: inserted, error } = await supabase
      .from("media_items")
      .insert({
        ...item,
        is_sample_data: false,
      })
      .select("id, slug")
      .single();

    if (error || !inserted) {
      return { ok: false, message: error?.message ?? "Failed to create media entry." };
    }

    revalidateUniversePaths([`/item/${inserted.slug}`]);
    return { ok: true, message: `Created "${item.title}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateMediaItemAction(
  id: string,
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "media item ID");
    const { item } = validateMediaItemInput(rawInput, validId);

    const { data: existing, error: fetchErr } = await supabase
      .from("media_items")
      .select("id, slug, category, audio_path, metadata")
      .eq("id", validId)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { ok: false, message: "Media entry not found." };
    }

    if (item.category === "manga" && item.related_anime_id) {
      const { data: animeRow, error: animeErr } = await supabase
        .from("media_items")
        .select("id")
        .eq("id", item.related_anime_id)
        .eq("category", "anime")
        .maybeSingle();

      if (animeErr || !animeRow) {
        return {
          ok: false,
          message: "Selected related anime entry does not exist.",
        };
      }
    }

    // Preserve character portrait focal positions stored in anime metadata
    const existingMeta =
      existing.metadata && typeof existing.metadata === "object"
        ? (existing.metadata as Record<string, unknown>)
        : null;
    if (
      item.category === "anime" &&
      existingMeta?.characterFocus &&
      typeof existingMeta.characterFocus === "object"
    ) {
      item.metadata = {
        ...item.metadata,
        characterFocus: existingMeta.characterFocus,
      };
    }

    const { error } = await supabase
      .from("media_items")
      .update(item)
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
    }

    if (existing.audio_path && existing.audio_path !== item.audio_path) {
      await cleanupUnusedAudioObject(supabase, existing.audio_path, validId);
    }

    const extra = [
      `/item/${item.slug}`,
      ...(existing.slug && existing.slug !== item.slug
        ? [`/item/${existing.slug}`]
        : []),
    ];
    revalidateUniversePaths(extra);
    return { ok: true, message: `Updated "${item.title}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function createCharacterAction(
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const input = validateStandaloneCharacterInput(rawInput);

    const { data: animeRow, error: animeErr } = await supabase
      .from("media_items")
      .select("id, slug")
      .eq("id", input.animeId)
      .eq("category", "anime")
      .maybeSingle();

    if (animeErr || !animeRow) {
      return {
        ok: false,
        message: "Selected associated Anime entry was not found.",
      };
    }

    const { count: existingCount } = await supabase
      .from("anime_characters")
      .select("id", { count: "exact", head: true })
      .eq("anime_id", input.animeId);

    const { data: insertedChar, error: insErr } = await supabase
      .from("anime_characters")
      .insert({
        anime_id: input.animeId,
        name: input.name,
        image_url: input.imageUrl,
        sort_order: existingCount ?? 0,
      })
      .select("id")
      .single();

    if (insErr || !insertedChar) {
      return {
        ok: false,
        message: insErr?.message ?? "Unable to create character.",
      };
    }

    if (input.quotes.length > 0) {
      const quoteRows = input.quotes.map((q, idx) => ({
        character_id: insertedChar.id,
        quote_text: q.quoteText,
        sort_order: idx,
      }));
      const { error: quoteErr } = await supabase
        .from("character_quotes")
        .insert(quoteRows);

      if (quoteErr) {
        await supabase
          .from("anime_characters")
          .delete()
          .eq("id", insertedChar.id);
        return {
          ok: false,
          message: `Failed to save quotes: ${quoteErr.message}`,
        };
      }
    }

    await updateAnimeCharacterFocusMetadata(
      supabase,
      input.animeId,
      insertedChar.id,
      input.imagePosition
    );

    revalidateUniversePaths([`/item/${animeRow.slug}`]);
    return { ok: true, message: `Added character "${input.name}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateCharacterAction(
  id: string,
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "character ID");
    const input = validateStandaloneCharacterInput(rawInput);

    const { data: existingChar, error: existingErr } = await supabase
      .from("anime_characters")
      .select("id, anime_id")
      .eq("id", validId)
      .maybeSingle();

    if (existingErr || !existingChar) {
      return { ok: false, message: "Character not found." };
    }

    const { data: targetAnime, error: animeErr } = await supabase
      .from("media_items")
      .select("id, slug")
      .eq("id", input.animeId)
      .eq("category", "anime")
      .maybeSingle();

    if (animeErr || !targetAnime) {
      return {
        ok: false,
        message: "Selected associated Anime entry was not found.",
      };
    }

    const { error: updErr } = await supabase
      .from("anime_characters")
      .update({
        anime_id: input.animeId,
        name: input.name,
        image_url: input.imageUrl,
      })
      .eq("id", validId);

    if (updErr) {
      return { ok: false, message: updErr.message };
    }

    await syncCharacterQuotes(supabase, validId, input.quotes);

    const extraPaths = [`/item/${targetAnime.slug}`];

    if (existingChar.anime_id !== input.animeId) {
      const { data: oldAnime } = await supabase
        .from("media_items")
        .select("slug")
        .eq("id", existingChar.anime_id)
        .maybeSingle();

      if (oldAnime?.slug) {
        extraPaths.push(`/item/${oldAnime.slug}`);
      }
      await updateAnimeCharacterFocusMetadata(
        supabase,
        existingChar.anime_id,
        validId,
        null
      );
    }

    await updateAnimeCharacterFocusMetadata(
      supabase,
      input.animeId,
      validId,
      input.imagePosition
    );

    revalidateUniversePaths(extraPaths);
    return { ok: true, message: `Updated character "${input.name}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteCharacterAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "character ID");

    const { data: existingChar } = await supabase
      .from("anime_characters")
      .select("id, anime_id, name")
      .eq("id", validId)
      .maybeSingle();

    if (!existingChar) {
      return { ok: false, message: "Character not found." };
    }

    const { data: animeRow } = await supabase
      .from("media_items")
      .select("slug")
      .eq("id", existingChar.anime_id)
      .maybeSingle();

    const { error } = await supabase
      .from("anime_characters")
      .delete()
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
    }

    await updateAnimeCharacterFocusMetadata(
      supabase,
      existingChar.anime_id,
      validId,
      null
    );

    revalidateUniversePaths(animeRow?.slug ? [`/item/${animeRow.slug}`] : []);
    return { ok: true, message: `Deleted character "${existingChar.name}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteMediaItemAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "media item ID");

    const { data: existing } = await supabase
      .from("media_items")
      .select("slug, audio_path")
      .eq("id", validId)
      .maybeSingle();

    const { error } = await supabase
      .from("media_items")
      .delete()
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
    }

    if (existing?.audio_path) {
      await cleanupUnusedAudioObject(supabase, existing.audio_path, validId);
    }

    const extra = existing?.slug ? [`/item/${existing.slug}`] : [];
    revalidateUniversePaths(extra);
    return { ok: true, message: "Media item deleted." };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function toggleMediaFlagAction(
  id: string,
  field: "is_published" | "is_favorite" | "is_featured",
  nextValue: boolean
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "media item ID");

    if (!["is_published", "is_favorite", "is_featured"].includes(field)) {
      return { ok: false, message: "Invalid toggle field." };
    }

    if (field === "is_published" && nextValue) {
      const { data: current } = await supabase
        .from("media_items")
        .select("category")
        .eq("id", validId)
        .maybeSingle();

      if (current && isLegacyCategory(String(current.category))) {
        return {
          ok: false,
          message:
            "Archived legacy entries cannot be published directly. Edit and assign one of the 7 active categories first.",
        };
      }
    }

    const { data, error } = await supabase
      .from("media_items")
      .update({ [field]: Boolean(nextValue) })
      .eq("id", validId)
      .select("slug")
      .maybeSingle();

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths(data?.slug ? [`/item/${data.slug}`] : []);
    return { ok: true, message: "Updated item status." };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function createDiaryEntryAction(
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const payload = validateDiaryInput(rawInput);

    const { error } = await supabase.from("diary_entries").insert({
      ...payload,
      is_sample_data: false,
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths();
    return { ok: true, message: `Added diary note "${payload.title}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateDiaryEntryAction(
  id: string,
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "diary entry ID");
    const payload = validateDiaryInput(rawInput);

    const { error } = await supabase
      .from("diary_entries")
      .update(payload)
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths();
    return { ok: true, message: `Updated diary note "${payload.title}".` };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteDiaryEntryAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const validId = validateUuid(id, "diary entry ID");

    const { error } = await supabase
      .from("diary_entries")
      .delete()
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths();
    return { ok: true, message: "Diary entry deleted." };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateOwnerProfileAction(
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const payload = validateOwnerProfileInput(
      rawInput,
      OWNER_CONFIG.interests
    );

    const { error } = await supabase.from("owner_profile").upsert(
      {
        id: "primary",
        ...payload,
      },
      { onConflict: "id" }
    );

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths();
    return { ok: true, message: "Owner profile saved." };
  } catch (err) {
    return handleActionError(err);
  }
}
