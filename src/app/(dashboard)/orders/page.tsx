import { auth } from "@/auth";
import { OrdersView } from "@/features/orders/orders-view";
import type { SessionUser } from "@/shared/types/domain";

export default async function OrdersPage() {
  const session = await auth();
  const user = session!.user as unknown as SessionUser;
  return <OrdersView user={user} />;
}
