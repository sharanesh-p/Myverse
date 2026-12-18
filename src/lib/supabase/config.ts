export interface SupabaseEnv {
  url: string;
  publishableKey: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Reads public Supabase environment variables.
 * Prefers `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (modern Supabase publishable key),
 * with fallback to `NEXT_PUBLIC_SUPABASE_ANON_KEY` if provided by an older project.
 */
export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !publishableKey) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

/**
 * Server-only owner UID lookup (`ADMIN_OWNER_USER_ID`).
 * Never prefixed with `NEXT_PUBLIC_` and never exposed to browser bundles.
 * Returns `null` if unset or malformed so all owner checks fail closed.
 */
export function getAdminOwnerUserId(): string | null {
  if (typeof window !== "undefined") {
    return null;
  }

  const raw = process.env.ADMIN_OWNER_USER_ID?.trim();
  if (!raw || !UUID_REGEX.test(raw)) {
    return null;
  }

  return raw.toLowerCase();
}
