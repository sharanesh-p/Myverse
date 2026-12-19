import React from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ShieldCheck } from "lucide-react";
import { getAuthenticatedOwner } from "@/lib/auth/ownerGuard";

/**
 * Server Component that verifies the Supabase Auth session via `getUser()` and
 * `ADMIN_OWNER_USER_ID`. Renders nothing for anonymous or non-owner visitors.
 */
export async function OwnerAdminNavLink({
  variant = "topbar",
}: {
  variant?: "topbar" | "drawer";
}) {
  await connection();
  const owner = await getAuthenticatedOwner();
  if (!owner) {
    return null;
  }

  if (variant === "drawer") {
    return (
      <div className="border-t border-[#C084FC]/14 p-3">
        <Link
          href="/admin"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#EC4899]/40 bg-gradient-to-r from-[#522B91]/55 to-[#EC4899]/20 px-3.5 py-2.5 text-xs font-semibold text-[#F5F3FF] hover:border-[#EC4899]/70 transition-colors"
        >
          <ShieldCheck className="h-4 w-4 text-[#EC4899]" aria-hidden />
          <span>Admin Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <Link
      href="/admin"
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC4899]/40 bg-gradient-to-r from-[#522B91]/55 to-[#EC4899]/20 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#F5F3FF] hover:border-[#EC4899]/70 hover:shadow-[0_0_20px_-6px_rgba(236,72,153,0.65)] transition-all"
      title="Open MyVerse Owner Admin Dashboard"
    >
      <ShieldCheck className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
      <span className="hidden sm:inline">Admin Dashboard</span>
      <span className="sm:hidden">Admin</span>
    </Link>
  );
}
