import { describe, expect, it } from "vitest";
import { assertTenantMatch, resolveTenantId } from "@/server/tenant-policy";
import { ForbiddenError } from "@/server/domain-errors";
import { formatCurrency, formatDateTime } from "@/shared/lib/format";
import type { SessionUser } from "@/shared/types/domain";

const tenantAdmin: SessionUser = {
  id: "u1",
  email: "admin@sedap.uz",
  fullName: "Admin",
  role: "RESTAURANT_ADMIN",
  restaurantId: "rest_1",
};

const superAdmin: SessionUser = {
  id: "u0",
  email: "super@sedap.uz",
  fullName: "Super",
  role: "SUPER_ADMIN",
  restaurantId: null,
};

describe("Tenant isolation & formatting", () => {
  it("prevents cross-tenant access for restaurant staff", () => {
    expect(() => assertTenantMatch(tenantAdmin, "rest_2")).toThrow(ForbiddenError);
    expect(() => resolveTenantId(tenantAdmin, "rest_2")).toThrow(ForbiddenError);
    expect(resolveTenantId(tenantAdmin)).toBe("rest_1");
  });

  it("allows SUPER_ADMIN to target a requested restaurant", () => {
    expect(resolveTenantId(superAdmin, "rest_2")).toBe("rest_2");
    expect(() => assertTenantMatch(superAdmin, "rest_2")).not.toThrow();
  });

  it("formats UZS/USD currencies and Asia/Tashkent timestamps", () => {
    expect(formatCurrency(78000, "UZS")).toBe("78,000 UZS");
    expect(formatCurrency(24.5, "USD")).toBe("$24.50");
    // 10:00 UTC == 15:00 Asia/Tashkent (UTC+5)
    expect(formatDateTime("2026-12-22T10:00:00.000Z", "Asia/Tashkent")).toContain("15:00");
  });
});
