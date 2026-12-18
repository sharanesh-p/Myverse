import { Suspense } from "react";
import { connection } from "next/server";
import { requireOwnerPage } from "@/lib/auth/ownerGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";

async function ProtectedAdminGate({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const { user } = await requireOwnerPage();

  return (
    <AdminShell ownerEmail={user.email ?? "Owner"}>{children}</AdminShell>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#090714] p-8">
          <CosmicPageSkeleton />
        </div>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
