import { prisma } from "@/server/prisma";
import { resolveTenantId } from "@/server/auth-guard";
import type { OrderStatus, SessionUser } from "@/shared/types/domain";

export async function getDashboardAnalytics(
  user: SessionUser,
  requestedRestaurantId?: string | null
) {
  const restaurantId =
    user.role === "SUPER_ADMIN" && !requestedRestaurantId
      ? undefined
      : resolveTenantId(user, requestedRestaurantId);

  const where = restaurantId ? { restaurantId } : {};

  const [orders, menuCount, upcomingEvents, wallet] = await Promise.all([
    prisma.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        status: true,
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.menuItem.count({ where }),
    prisma.calendarEvent.count({
      where: {
        ...where,
        startsAt: { gte: new Date() },
      },
    }),
    restaurantId
      ? prisma.wallet.findUnique({ where: { restaurantId } })
      : prisma.wallet.aggregate({ _sum: { balance: true } }),
  ]);

  const totalOrders = orders.length;
  const totalDelivered = orders.filter((o) => o.status === "DELIVERED").length;
  const totalCanceled = orders.filter((o) => o.status === "CANCELLED").length;
  const totalRevenue = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const statusCounts: Record<OrderStatus, number> = {
    PENDING: 0,
    CONFIRMED: 0,
    PREPARING: 0,
    READY: 0,
    ON_DELIVERY: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };

  for (const order of orders) {
    const status = order.status as OrderStatus;
    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
  }

  // Build 7-day time series in UTC normalized to YYYY-MM-DD labels
  const days: string[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }

  const dailyMap = new Map<string, { date: string; orders: number; revenue: number }>(
    days.map((d) => [d, { date: d.slice(5), orders: 0, revenue: 0 }])
  );

  for (const order of orders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (bucket) {
      bucket.orders += 1;
      if (order.status === "DELIVERED") {
        bucket.revenue += order.totalAmount;
      }
    }
  }

  const walletBalance =
    wallet && "balance" in wallet
      ? wallet.balance
      : wallet && "_sum" in wallet
      ? wallet._sum.balance ?? 0
      : 0;

  return {
    kpis: {
      totalOrders,
      totalDelivered,
      totalCanceled,
      totalRevenue,
      menuCount,
      upcomingEvents,
      walletBalance,
    },
    dailySeries: Array.from(dailyMap.values()),
    statusBreakdown: Object.entries(statusCounts)
      .filter(([, count]) => count > 0)
      .map(([status, count]) => ({ status, count })),
    recentOrders: orders.slice(0, 6),
  };
}
