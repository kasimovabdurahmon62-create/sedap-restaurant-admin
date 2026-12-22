import { describe, expect, it } from "vitest";
import {
  calendarEventSchema,
  menuItemSchema,
  walletDebitSchema,
} from "@/server/validators";

describe("Domain validators", () => {
  it("rejects calendar event when endsAt equals or precedes startsAt", () => {
    const equalResult = calendarEventSchema.safeParse({
      type: "RESERVATION",
      title: "Table 1",
      startsAt: "2026-12-22T12:00:00.000Z",
      endsAt: "2026-12-22T12:00:00.000Z",
    });
    expect(equalResult.success).toBe(false);

    const validResult = calendarEventSchema.safeParse({
      type: "RESERVATION",
      title: "Table 1",
      startsAt: "2026-12-22T12:00:00.000Z",
      endsAt: "2026-12-22T13:30:00.000Z",
    });
    expect(validResult.success).toBe(true);
  });

  it("rejects non-positive menu item price", () => {
    const invalid = menuItemSchema.safeParse({
      categoryId: "cat_1",
      name: "Burger",
      price: 0,
    });
    expect(invalid.success).toBe(false);
  });

  it("rejects non-positive wallet debit amount", () => {
    const invalid = walletDebitSchema.safeParse({
      amount: -500,
      provider: "INTERNAL",
    });
    expect(invalid.success).toBe(false);
  });
});
