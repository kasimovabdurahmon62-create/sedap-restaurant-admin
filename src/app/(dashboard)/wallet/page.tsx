import { auth } from "@/auth";
import { WalletView } from "@/features/wallet/wallet-view";
import { Card, CardContent } from "@/shared/ui/primitives";
import type { SessionUser } from "@/shared/types/domain";

export default async function WalletPage() {
  const session = await auth();
  const user = session!.user as unknown as SessionUser;

  if (!["SUPER_ADMIN", "RESTAURANT_ADMIN"].includes(user.role)) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-rose-600">
          Access denied. Only Restaurant Admins or Super Admins can view Wallet financials.
        </CardContent>
      </Card>
    );
  }

  return <WalletView user={user} />;
}
