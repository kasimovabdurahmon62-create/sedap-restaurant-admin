import bcrypt from "bcryptjs";
import { Currency, Role } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { requireRole, resolveTenantId } from "@/server/auth-guard";
import { ValidationError } from "@/server/errors";
import type { SessionUser } from "@/shared/types/domain";

export async function listRestaurants(user: SessionUser) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);

  if (user.role === "SUPER_ADMIN") {
    return prisma.restaurant.findMany({
      include: {
        wallet: { select: { balance: true, currency: true } },
        _count: { select: { users: true, orders: true, menuItems: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  const restaurantId = resolveTenantId(user);
  return prisma.restaurant.findMany({
    where: { id: restaurantId },
    include: {
      wallet: { select: { balance: true, currency: true } },
      _count: { select: { users: true, orders: true, menuItems: true } },
    },
  });
}

export async function createRestaurant(
  user: SessionUser,
  input: {
    name: string;
    slug: string;
    currency: Currency;
    timezone: string;
    adminEmail: string;
    adminName: string;
    adminPassword: string;
  }
) {
  requireRole(user, ["SUPER_ADMIN"]);

  const existingSlug = await prisma.restaurant.findUnique({ where: { slug: input.slug } });
  if (existingSlug) {
    throw new ValidationError("Restaurant slug already exists", {
      slug: ["Choose a unique restaurant slug"],
    });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: input.adminEmail.toLowerCase() },
  });
  if (existingUser) {
    throw new ValidationError("Admin email is already in use", {
      adminEmail: ["This email is already registered"],
    });
  }

  const passwordHash = await bcrypt.hash(input.adminPassword, 10);

  return prisma.$transaction(async (tx) => {
    const restaurant = await tx.restaurant.create({
      data: {
        name: input.name,
        slug: input.slug,
        currency: input.currency,
        timezone: input.timezone,
        isActive: true,
      },
    });

    await tx.wallet.create({
      data: {
        restaurantId: restaurant.id,
        balance: 0,
        currency: input.currency,
      },
    });

    await tx.user.create({
      data: {
        restaurantId: restaurant.id,
        email: input.adminEmail.toLowerCase(),
        fullName: input.adminName,
        passwordHash,
        role: Role.RESTAURANT_ADMIN,
      },
    });

    return restaurant;
  });
}

export async function listStaff(user: SessionUser, requestedRestaurantId?: string | null) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const restaurantId =
    user.role === "SUPER_ADMIN" && !requestedRestaurantId
      ? undefined
      : resolveTenantId(user, requestedRestaurantId);

  return prisma.user.findMany({
    where: restaurantId ? { restaurantId } : { restaurantId: { not: null } },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      restaurantId: true,
      createdAt: true,
      restaurant: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createStaff(
  user: SessionUser,
  input: {
    fullName: string;
    email: string;
    password: string;
    role: Exclude<Role, "SUPER_ADMIN">;
    restaurantId?: string;
  }
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const restaurantId = resolveTenantId(user, input.restaurantId);

  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (existing) {
    throw new ValidationError("Email is already registered", {
      email: ["A user with this email already exists"],
    });
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  return prisma.user.create({
    data: {
      restaurantId,
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      restaurantId: true,
      createdAt: true,
    },
  });
}
