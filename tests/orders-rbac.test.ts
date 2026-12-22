import { describe, expect, it } from "vitest";
import { assertOrderTransition } from "@/server/order-policy";
import { ForbiddenError, ValidationError } from "@/server/domain-errors";

describe("Order status transitions & RBAC", () => {
  it("allows full lifecycle across authorized roles", () => {
    expect(() => assertOrderTransition("PENDING", "CONFIRMED", "CASHIER")).not.toThrow();
    expect(() => assertOrderTransition("CONFIRMED", "PREPARING", "CHEF")).not.toThrow();
    expect(() => assertOrderTransition("PREPARING", "READY", "CHEF")).not.toThrow();
    expect(() => assertOrderTransition("READY", "ON_DELIVERY", "COURIER")).not.toThrow();
    expect(() => assertOrderTransition("ON_DELIVERY", "DELIVERED", "COURIER")).not.toThrow();
  });

  it("blocks CHEF from confirming or delivering orders (403)", () => {
    expect(() => assertOrderTransition("PENDING", "CONFIRMED", "CHEF")).toThrow(ForbiddenError);
    expect(() => assertOrderTransition("ON_DELIVERY", "DELIVERED", "CHEF")).toThrow(ForbiddenError);
  });

  it("blocks COURIER from cancelling orders (403)", () => {
    expect(() => assertOrderTransition("READY", "CANCELLED", "COURIER")).toThrow(ForbiddenError);
  });

  it("blocks skipping workflow steps or modifying delivered orders (422)", () => {
    expect(() => assertOrderTransition("PENDING", "DELIVERED", "RESTAURANT_ADMIN")).toThrow(
      ValidationError
    );
    expect(() => assertOrderTransition("DELIVERED", "CANCELLED", "RESTAURANT_ADMIN")).toThrow(
      ValidationError
    );
  });
});
