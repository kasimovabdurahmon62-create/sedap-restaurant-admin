import { z } from "zod";

export const orderStatusEnum = z.enum([
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "ON_DELIVERY",
  "DELIVERED",
  "CANCELLED",
]);

export const updateOrderStatusSchema = z.object({
  status: orderStatusEnum,
  courierId: z.string().min(1).optional().nullable(),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required"),
  customerPhone: z.string().trim().min(7, "Customer phone is required"),
  scheduledAt: z.string().datetime().optional().nullable(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, "At least one menu item is required"),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(60),
  sortOrder: z.number().int().min(0).optional(),
});

export const menuItemSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().trim().min(2, "Dish name is required").max(120),
  description: z.string().trim().max(500).optional().default(""),
  price: z.number().int("Price must be a whole number").positive("Price must be greater than 0"),
  imageUrl: z.string().trim().optional().default(""),
  isAvailable: z.boolean().optional().default(true),
});

export const menuItemPatchSchema = menuItemSchema.partial();

export const calendarEventSchema = z
  .object({
    type: z.enum(["RESERVATION", "ORDER_SCHEDULE", "KITCHEN_DELIVERY"]),
    title: z.string().trim().min(2, "Title is required").max(160),
    guestCount: z.number().int().positive().optional().nullable(),
    orderId: z.string().min(1).optional().nullable(),
    startsAt: z.string().datetime({ message: "Valid start datetime is required" }),
    endsAt: z.string().datetime({ message: "Valid end datetime is required" }),
  })
  .refine((data) => new Date(data.endsAt) > new Date(data.startsAt), {
    message: "End time must be after start time",
    path: ["endsAt"],
  });

export const walletDebitSchema = z.object({
  amount: z.number().int().positive("Amount must be greater than 0"),
  provider: z.enum(["INTERNAL", "PAYME", "CLICK", "STRIPE"]).default("INTERNAL"),
  note: z.string().trim().max(240).optional().default("Manual payout"),
});

export const chatMessageSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(2000),
  senderType: z.enum(["STAFF", "CUSTOMER"]).optional().default("STAFF"),
});

export const createConversationSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required"),
  customerRef: z.string().trim().min(3, "Customer phone or reference is required"),
  initialMessage: z.string().trim().min(1).max(2000).optional(),
});

export const createRestaurantSchema = z.object({
  name: z.string().trim().min(2, "Restaurant name is required"),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
  currency: z.enum(["UZS", "USD"]).default("UZS"),
  timezone: z.string().trim().min(2).default("Asia/Tashkent"),
  adminEmail: z.string().email("Valid admin email is required"),
  adminName: z.string().trim().min(2, "Admin name is required"),
  adminPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export const createStaffSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["RESTAURANT_ADMIN", "CASHIER", "CHEF", "COURIER"]),
  restaurantId: z.string().min(1).optional(),
});
