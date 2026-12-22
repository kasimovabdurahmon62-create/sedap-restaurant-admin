import { ForbiddenError, ValidationError } from "@/server/domain-errors";
import {
  ORDER_STATUS_TRANSITIONS,
  ROLE_ALLOWED_ORDER_TARGETS,
  type OrderStatus,
  type Role,
} from "@/shared/types/domain";

export function assertOrderTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
  role: Role
): void {
  const allowedTargetsForRole = ROLE_ALLOWED_ORDER_TARGETS[role];
  if (!allowedTargetsForRole.includes(nextStatus)) {
    throw new ForbiddenError(
      `Role ${role} cannot transition an order to ${nextStatus}`
    );
  }

  const validNextStatuses = ORDER_STATUS_TRANSITIONS[currentStatus];
  if (!validNextStatuses.includes(nextStatus)) {
    throw new ValidationError(
      `Invalid status transition from ${currentStatus} to ${nextStatus}`,
      {
        status: [`Cannot move order from ${currentStatus} to ${nextStatus}`],
      }
    );
  }
}
