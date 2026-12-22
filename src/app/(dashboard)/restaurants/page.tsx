import { auth } from "@/auth";
import { TenantsView } from "@/features/restaurants/tenants-view";
import { Card, CardContent } from "@/shared/ui/primitives";
import type { SessionUser } from "@/shared/types/domain";

export default async function RestaurantsPage() {
  const session = await auth();
  const user = session!.user as unknown as SessionUser;

  if (!["SUPER_ADMIN", "RESTAURANT_ADMIN"].includes(user.role)) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-rose-600">
          Access denied for role {user.role}.
        </CardContent>
      </Card>
    );
  }

  return <TenantsView user={user} />;
}
