import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardShell } from "@/shared/ui/dashboard-shell";
import type { SessionUser } from "@/shared/types/domain";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user as unknown as SessionUser | undefined;

  if (!user || !user.id) {
    redirect("/login");
  }

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
