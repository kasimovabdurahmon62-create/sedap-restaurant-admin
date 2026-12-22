import { CalendarEventType } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { assertTenantMatch, requireRole, resolveTenantId } from "@/server/auth-guard";
import { NotFoundError, ValidationError } from "@/server/errors";
import type { SessionUser } from "@/shared/types/domain";

export async function listCalendarEvents(
  user: SessionUser,
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const restaurantId =
    user.role === "SUPER_ADMIN" && !requestedRestaurantId
      ? undefined
      : resolveTenantId(user, requestedRestaurantId);

  return prisma.calendarEvent.findMany({
    where: restaurantId ? { restaurantId } : {},
    include: {
      order: { select: { id: true, orderNumber: true, status: true } },
    },
    orderBy: { startsAt: "asc" },
  });
}

export async function createCalendarEvent(
  user: SessionUser,
  input: {
    type: CalendarEventType;
    title: string;
    guestCount?: number | null;
    orderId?: string | null;
    startsAt: string;
    endsAt: string;
  },
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(input.endsAt);

  if (endsAt <= startsAt) {
    throw new ValidationError("End time must be after start time", {
      endsAt: ["End time must be after start time"],
    });
  }

  return prisma.calendarEvent.create({
    data: {
      restaurantId,
      type: input.type,
      title: input.title,
      guestCount: input.guestCount ?? null,
      orderId: input.orderId ?? null,
      startsAt,
      endsAt,
      status: "SCHEDULED",
    },
  });
}

export async function deleteCalendarEvent(user: SessionUser, eventId: string) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const event = await prisma.calendarEvent.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new NotFoundError("Calendar event not found");
  }
  assertTenantMatch(user, event.restaurantId);
  await prisma.calendarEvent.delete({ where: { id: eventId } });
  return { deleted: true };
}
