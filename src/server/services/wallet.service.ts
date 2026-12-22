import { PaymentProvider, TransactionStatus, TransactionType } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { requireRole, resolveTenantId } from "@/server/auth-guard";
import { ValidationError } from "@/server/errors";
import { listPaymentProviderCapabilities } from "@/server/payment-provider";
import type { SessionUser } from "@/shared/types/domain";

export async function getWalletOverview(
  user: SessionUser,
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  const restaurant = await prisma.restaurant.findUniqueOrThrow({
    where: { id: restaurantId },
  });

  const wallet = await prisma.wallet.upsert({
    where: { restaurantId },
    update: {},
    create: {
      restaurantId,
      balance: 0,
      currency: restaurant.currency,
    },
    include: {
      transactions: {
        include: {
          order: { select: { id: true, orderNumber: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });

  return {
    wallet,
    providers: listPaymentProviderCapabilities(),
  };
}

export async function createManualDebit(
  user: SessionUser,
  input: { amount: number; provider: PaymentProvider; note?: string },
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  if (input.provider !== "INTERNAL") {
    throw new ValidationError(
      `${input.provider} payouts will be enabled in v2. Use INTERNAL ledger for now.`,
      { provider: ["Only INTERNAL ledger is active in v1"] }
    );
  }

  return prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { restaurantId } });
    if (!wallet || wallet.balance < input.amount) {
      throw new ValidationError("Insufficient wallet balance for payout", {
        amount: ["Amount exceeds current wallet balance"],
      });
    }

    const transaction = await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: TransactionType.DEBIT,
        amount: input.amount,
        provider: input.provider,
        status: TransactionStatus.COMPLETED,
        note: input.note || "Manual payout",
      },
    });

    const updatedWallet = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { decrement: input.amount } },
    });

    return { wallet: updatedWallet, transaction };
  });
}
