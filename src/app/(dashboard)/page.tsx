import { auth } from "@/auth";
import { DashboardView } from "@/features/analytics/dashboard-view";
import type { SessionUser } from "@/shared/types/domain";

export default async function HomePage() {
  const session = await auth();
  const user = session!.user as unknown as SessionUser;
  return <DashboardView user={user} />;
}
