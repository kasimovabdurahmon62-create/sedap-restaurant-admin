import { prisma } from "@/server/prisma";
import { assertTenantMatch, requireRole, resolveTenantId } from "@/server/auth-guard";
import { NotFoundError, ValidationError } from "@/server/errors";
import type { SessionUser } from "@/shared/types/domain";

export async function listMenu(user: SessionUser, requestedRestaurantId?: string | null) {
  const restaurantId =
    user.role === "SUPER_ADMIN" && !requestedRestaurantId
      ? undefined
      : resolveTenantId(user, requestedRestaurantId);

  const [categories, items] = await Promise.all([
    prisma.category.findMany({
      where: restaurantId ? { restaurantId } : {},
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.menuItem.findMany({
      where: restaurantId ? { restaurantId } : {},
      include: {
        category: { select: { id: true, name: true } },
        restaurant: { select: { id: true, name: true, currency: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { categories, items };
}

export async function createCategory(
  user: SessionUser,
  input: { name: string; sortOrder?: number },
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  return prisma.category.create({
    data: {
      restaurantId,
      name: input.name,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}

export async function createMenuItem(
  user: SessionUser,
  input: {
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    isAvailable?: boolean;
  },
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
  });

  if (!category || category.restaurantId !== restaurantId) {
    throw new ValidationError("Category does not belong to this restaurant", {
      categoryId: ["Select a valid category for this restaurant"],
    });
  }

  return prisma.menuItem.create({
    data: {
      restaurantId,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description ?? "",
      price: input.price,
      imageUrl: input.imageUrl ?? "",
      isAvailable: input.isAvailable ?? true,
    },
    include: {
      category: { select: { id: true, name: true } },
    },
  });
}

export async function updateMenuItem(
  user: SessionUser,
  itemId: string,
  input: {
    categoryId?: string;
    name?: string;
    description?: string;
    price?: number;
    imageUrl?: string;
    isAvailable?: boolean;
  }
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);

  const existing = await prisma.menuItem.findUnique({ where: { id: itemId } });
  if (!existing) {
    throw new NotFoundError("Menu item not found");
  }

  assertTenantMatch(user, existing.restaurantId);

  if (input.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: input.categoryId },
    });
    if (!category || category.restaurantId !== existing.restaurantId) {
      throw new ValidationError("Category does not belong to this restaurant", {
        categoryId: ["Invalid category for this restaurant"],
      });
    }
  }

  return prisma.menuItem.update({
    where: { id: itemId },
    data: input,
    include: {
      category: { select: { id: true, name: true } },
    },
  });
}

export async function deleteMenuItem(user: SessionUser, itemId: string) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN"]);
  const existing = await prisma.menuItem.findUnique({ where: { id: itemId } });
  if (!existing) {
    throw new NotFoundError("Menu item not found");
  }

  assertTenantMatch(user, existing.restaurantId);
  await prisma.menuItem.delete({ where: { id: itemId } });
  return { deleted: true };
}
