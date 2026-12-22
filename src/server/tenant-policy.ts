import { ForbiddenError, ValidationError } from "@/server/domain-errors";
import type { Role, SessionUser } from "@/shared/types/domain";

export function requireRole(user: SessionUser, allowedRoles: Role[]): void {
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError(
      `Role ${user.role} is not allowed to perform this action`
    );
  }
}

export function resolveTenantId(
  user: SessionUser,
  requestedRestaurantId?: string | null
): string {
  if (user.role === "SUPER_ADMIN") {
    if (requestedRestaurantId) {
      return requestedRestaurantId;
    }
    if (user.restaurantId) {
      return user.restaurantId;
    }
    throw new ValidationError("Select a restaurant tenant first", {
      restaurantId: ["restaurantId is required for Super Admin operations"],
    });
  }

  if (!user.restaurantId) {
    throw new ForbiddenError("User is not assigned to any restaurant");
  }

  if (requestedRestaurantId && requestedRestaurantId !== user.restaurantId) {
    throw new ForbiddenError("Cross-tenant access is forbidden");
  }

  return user.restaurantId;
}

export function assertTenantMatch(user: SessionUser, resourceRestaurantId: string): void {
  if (user.role === "SUPER_ADMIN") {
    return;
  }
  if (!user.restaurantId || user.restaurantId !== resourceRestaurantId) {
    throw new ForbiddenError("Cross-tenant access is forbidden");
  }
}
