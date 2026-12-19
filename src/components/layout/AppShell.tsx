import React, { Suspense } from "react";
import { AppShellClient } from "./AppShellClient";
import { OwnerAdminNavLink } from "./OwnerAdminNavLink";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShellClient
      adminNavSlot={
        <Suspense fallback={null}>
          <OwnerAdminNavLink variant="topbar" />
        </Suspense>
      }
      mobileAdminNavSlot={
        <Suspense fallback={null}>
          <OwnerAdminNavLink variant="drawer" />
        </Suspense>
      }
    >
      {children}
    </AppShellClient>
  );
}
