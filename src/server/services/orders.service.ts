import { OrderStatus, PaymentProvider, TransactionStatus, TransactionType } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { assertTenantMatch, requireRole, resolveTenantId } from "@/server/tenant-policy";
import { NotFoundError, ValidationError } from "@/server/domain-errors";
import { assertOrderTransition } from "@/server/order-policy";
import type { OrderStatus as DomainOrderStatus, SessionUser } from "@/shared/types/domain";

export { assertOrderTransition };

export async function listOrders(
  user: SessionUser,
  options?: { status?: string | null; restaurantId?: string | null; search?: string | null }
) {
  const where: Record<string, unknown> = {};

  if (user.role === "SUPER_ADMIN") {
    if (options?.restaurantId) {
      where.restaurantId = options.restaurantId;
    }
  } else {
    where.restaurantId = resolveTenantId(user);
  }

  if (options?.status && options.status !== "ALL") {
    where.status = options.status;
  }

  if (options?.search) {
    where.OR = [
      { orderNumber: { contains: options.search } },
      { customerName: { contains: options.search } },
      { customerPhone: { contains: options.search } },
    ];
  }

  return prisma.order.findMany({
    where,
    include: {
      restaurant: { select: { id: true, name: true, currency: true, timezone: true } },
      courier: { select: { id: true, fullName: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function getOrderById(user: SessionUser, orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      restaurant: { select: { id: true, name: true, currency: true, timezone: true } },
      courier: { select: { id: true, fullName: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true, price: true } },
        },
      },
      walletTransaction: true,
    },
  });

  if (!order) {
    throw new NotFoundError("Order not found");
  }

  assertTenantMatch(user, order.restaurantId);
  return order;
}

export async function createOrder(
  user: SessionUser,
  input: {
    customerName: string;
    customerPhone: string;
    scheduledAt?: string | null;
    items: Array<{ menuItemId: string; quantity: number }>;
  },
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  const menuItemIds = input.items.map((i) => i.menuItemId);
  const menuItems = await prisma.menuItem.findMany({
    where: {
      id: { in: menuItemIds },
      restaurantId,
      isAvailable: true,
    },
  });

  if (menuItems.length !== menuItemIds.length) {
    throw new ValidationError("One or more menu items are unavailable or invalid", {
      items: ["Menu items must belong to this restaurant and be available"],
    });
  }

  const priceMap = new Map(menuItems.map((m) => [m.id, m.price]));
  let totalAmount = 0;
  const orderItemsData = input.items.map((item) => {
    const unitPrice = priceMap.get(item.menuItemId) ?? 0;
    totalAmount += unitPrice * item.quantity;
    return {
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      unitPrice,
    };
  });

  const orderCount = await prisma.order.count({ where: { restaurantId } });
  const orderNumber = `ORD-${1001 + orderCount}`;

  return prisma.order.create({
    data: {
      restaurantId,
      orderNumber,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      status: OrderStatus.PENDING,
      totalAmount,
      scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      items: {
        create: orderItemsData,
      },
    },
    include: {
      items: { include: { menuItem: { select: { id: true, name: true } } } },
    },
  });
}

export async function transitionOrderStatus(
  user: SessionUser,
  orderId: string,
  nextStatus: DomainOrderStatus,
  courierId?: string | null
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { restaurant: true },
    });

    if (!order) {
      throw new NotFoundError("Order not found");
    }

    assertTenantMatch(user, order.restaurantId);
    assertOrderTransition(order.status as DomainOrderStatus, nextStatus, user.role);

    const assignedCourierId =
      nextStatus === "ON_DELIVERY"
        ? courierId ?? (user.role === "COURIER" ? user.id : order.courierId)
        : order.courierId;

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        status: nextStatus as OrderStatus,
        courierId: assignedCourierId,
      },
      include: {
        restaurant: { select: { id: true, name: true, currency: true, timezone: true } },
        courier: { select: { id: true, fullName: true } },
        items: { include: { menuItem: { select: { id: true, name: true } } } },
      },
    });

    // Credit the restaurant wallet idempotently once an order is delivered.
    if (nextStatus === "DELIVERED") {
      const existingCredit = await tx.walletTransaction.findUnique({
        where: { orderId: order.id },
      });

      if (!existingCredit) {
        const wallet = await tx.wallet.upsert({
          where: { restaurantId: order.restaurantId },
          update: {},
          create: {
            restaurantId: order.restaurantId,
            balance: 0,
            currency: order.restaurant.currency,
          },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: wallet.id,
            orderId: order.id,
            type: TransactionType.CREDIT,
            amount: order.totalAmount,
            provider: PaymentProvider.INTERNAL,
            status: TransactionStatus.COMPLETED,
            note: `Order ${order.orderNumber} delivered`,
          },
        });

        await tx.wallet.update({
          where: { id: wallet.id },
          data: { balance: { increment: order.totalAmount } },
        });
      }
    }

    return updatedOrder;
  });
}
