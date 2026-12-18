import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedOwner } from "@/lib/auth/ownerGuard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const owner = await getAuthenticatedOwner();
  if (owner) {
    redirect("/admin");
  }

  const params = await searchParams;
  return (
    <AdminLoginForm unauthorizedNotice={params.error === "unauthorized"} />
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen w-full bg-[#090714] flex items-center justify-center"
          aria-busy="true"
          aria-label="Loading Admin Login"
        >
          <div className="h-9 w-9 rounded-full border-2 border-[#8B5CF6]/30 border-t-[#EC4899] animate-spin" />
        </div>
      }
    >
      <AdminLoginContent searchParams={searchParams} />
    </Suspense>
  );
}
