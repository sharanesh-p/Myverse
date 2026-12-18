import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  getAdminOwnerUserId,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface AuthenticatedOwner {
  user: User;
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>;
}

export class OwnerAuthorizationError extends Error {
  readonly status: 401 | 403 | 503;

  constructor(message: string, status: 401 | 403 | 503) {
    super(message);
    this.name = "OwnerAuthorizationError";
    this.status = status;
  }
}

/**
 * Checks whether the given Supabase User matches the configured server-only
 * `ADMIN_OWNER_USER_ID`. Fails closed if env config is missing or invalid.
 */
export function isAuthorizedOwnerUser(user: User | null | undefined): boolean {
  const ownerUid = getAdminOwnerUserId();
  if (!ownerUid || !user?.id) {
    return false;
  }
  return user.id.toLowerCase() === ownerUid;
}

/**
 * Returns the authenticated owner session using `supabase.auth.getUser()`
 * (verifying authenticity against Supabase Auth, never trusting cookies alone).
 * Returns `null` for unauthenticated visitors, non-owner users, or unconfigured envs.
 */
export async function getAuthenticatedOwner(): Promise<AuthenticatedOwner | null> {
  if (!isSupabaseConfigured() || !getAdminOwnerUserId()) {
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !isAuthorizedOwnerUser(user)) {
      return null;
    }

    return { user, supabase };
  } catch {
    return null;
  }
}

/**
 * Guard for Server Components (redirects to `/admin/login` on failure).
 */
export async function requireOwnerPage(): Promise<AuthenticatedOwner> {
  const auth = await getAuthenticatedOwner();
  if (!auth) {
    redirect("/admin/login");
  }
  return auth;
}

/**
 * Strict server-side guard for Server Actions and Route Handlers.
 * Distinguishes unauthenticated (401), unauthorized authenticated user (403),
 * and missing server owner config (503) — always failing closed.
 */
export async function requireOwnerAction(): Promise<AuthenticatedOwner> {
  const ownerUid = getAdminOwnerUserId();
  if (!isSupabaseConfigured() || !ownerUid) {
    throw new OwnerAuthorizationError(
      "Owner administration is not configured on the server.",
      503
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new OwnerAuthorizationError("Authentication required.", 401);
  }

  if (!isAuthorizedOwnerUser(user)) {
    throw new OwnerAuthorizationError(
      "Forbidden: account is not authorized as the MyVerse owner.",
      403
    );
  }

  return { user, supabase };
}
