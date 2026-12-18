import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  getAdminOwnerUserId,
  getSupabaseEnv,
} from "@/lib/supabase/config";

/**
 * Next.js 16 Proxy convention (replaces deprecated middleware.ts).
 *
 * - Keeps all public visitor routes completely accessible without login.
 * - Refreshes Supabase auth cookies when present or on `/admin*` routes.
 * - Enforces owner authentication for `/admin` and `/admin/*` (excluding `/admin/login`).
 * - Redirects an already-authenticated owner away from `/admin/login` to `/admin`.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const { pathname } = request.nextUrl;
  const isAdminLogin = pathname === "/admin/login";
  const isAdminRoute =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/api/admin");

  const env = getSupabaseEnv();
  const ownerUid = getAdminOwnerUserId();

  // Fail closed on protected admin routes if Supabase or owner UID is missing
  if (isAdminRoute && !isAdminLogin && (!env || !ownerUid)) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: "Owner administration is not configured." },
        { status: 503 }
      );
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (!env) {
    return response;
  }

  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  // Skip auth network check on public requests when no Supabase session cookie exists
  if (!isAdminRoute && !hasSupabaseCookie) {
    return response;
  }

  // If requesting protected /admin* with no auth cookie, fail closed immediately
  if (isAdminRoute && !isAdminLogin && !hasSupabaseCookie) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isOwner = Boolean(
    user && ownerUid && user.id.toLowerCase() === ownerUid
  );

  if (isAdminLogin) {
    if (isOwner) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return response;
  }

  if (isAdminRoute && !isOwner) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: user ? "Forbidden" : "Authentication required." },
        { status: user ? 403 : 401 }
      );
    }
    const loginUrl = new URL("/admin/login", request.url);
    if (user && !isOwner) {
      loginUrl.searchParams.set("error", "unauthorized");
    }
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
