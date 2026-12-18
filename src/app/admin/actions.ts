"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { OWNER_CONFIG } from "@/config/owner";
import {
  isAuthorizedOwnerUser,
  OwnerAuthorizationError,
  requireOwnerAction,
} from "@/lib/auth/ownerGuard";
import {
  getAdminOwnerUserId,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  validateDiaryInput,
  validateMediaItemInput,
  validateOwnerProfileInput,
  validateUuid,
  ValidationError,
} from "@/lib/validation/adminSchemas";

export interface ActionResult {
  ok: boolean;
  message: string;
}

function revalidateUniversePaths(extraPaths: string[] = []) {
  const paths = [
    "/",
    "/intro",
    "/gaming",
    "/anime",
    "/manga-books",
    "/movies",
    "/dramas-series",
    "/music",
    "/favorites",
    "/reviews",
    "/diary",
    "/timeline",
    "/wishlist",
    "/statistics",
    "/admin",
    "/admin/media",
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

export async function createMediaItemAction(
  rawInput: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const { supabase } = await requireOwnerAction();
    const payload = validateMediaItemInput(rawInput);

    const { error } = await supabase.from("media_items").insert({
      ...payload,
      is_sample_data: false,
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths([`/item/${payload.slug}`]);
    return { ok: true, message: `Created "${payload.title}".` };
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
    const payload = validateMediaItemInput(rawInput);

    const { error } = await supabase
      .from("media_items")
      .update(payload)
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateUniversePaths([`/item/${payload.slug}`]);
    return { ok: true, message: `Updated "${payload.title}".` };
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
      .select("slug")
      .eq("id", validId)
      .maybeSingle();

    const { error } = await supabase
      .from("media_items")
      .delete()
      .eq("id", validId);

    if (error) {
      return { ok: false, message: error.message };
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
