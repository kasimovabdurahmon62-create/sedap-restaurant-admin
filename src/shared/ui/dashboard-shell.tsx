"use client";

import React from "react";
import { signOut } from "next-auth/react";
import { AppShell } from "@/shared/ui/app-shell";
import type { SessionUser } from "@/shared/types/domain";

export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  return (
    <AppShell user={user} onSignOut={() => signOut({ callbackUrl: "/login" })}>
      {children}
    </AppShell>
  );
}
