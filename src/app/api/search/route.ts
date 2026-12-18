import { NextRequest, NextResponse } from "next/server";
import { searchUniverseItems } from "@/lib/repositories/universeRepository";

/**
 * Read-only public search endpoint used by GlobalSearchModal across all routes.
 * Respects Supabase RLS when configured or runs in Sample Preview Mode when unset.
 */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const result = await searchUniverseItems(query);

  return NextResponse.json(result, {
    status: result.source === "error" ? 503 : 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
