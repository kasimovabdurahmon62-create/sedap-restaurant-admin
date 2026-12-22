export type Role =
  | "SUPER_ADMIN"
  | "RESTAURANT_ADMIN"
  | "CASHIER"
  | "CHEF"
  | "COURIER";

export type Currency = "UZS" | "USD";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "ON_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type TransactionType = "CREDIT" | "DEBIT";
export type PaymentProvider = "INTERNAL" | "PAYME" | "CLICK" | "STRIPE";
export type TransactionStatus = "COMPLETED" | "PENDING" | "FAILED";
export type CalendarEventType = "RESERVATION" | "ORDER_SCHEDULE" | "KITCHEN_DELIVERY";
export type ChatSenderType = "CUSTOMER" | "STAFF";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  restaurantId: string | null;
  restaurantName?: string | null;
  currency?: Currency;
  timezone?: string;
}

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["ON_DELIVERY", "CANCELLED"],
  ON_DELIVERY: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const ROLE_ALLOWED_ORDER_TARGETS: Record<Role, OrderStatus[]> = {
  SUPER_ADMIN: ["CONFIRMED", "PREPARING", "READY", "ON_DELIVERY", "DELIVERED", "CANCELLED"],
  RESTAURANT_ADMIN: ["CONFIRMED", "PREPARING", "READY", "ON_DELIVERY", "DELIVERED", "CANCELLED"],
  CASHIER: ["CONFIRMED", "CANCELLED"],
  CHEF: ["PREPARING", "READY"],
  COURIER: ["ON_DELIVERY", "DELIVERED"],
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY: "Ready",
  ON_DELIVERY: "On Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  RESTAURANT_ADMIN: "Restaurant Admin",
  CASHIER: "Cashier",
  CHEF: "Chef",
  COURIER: "Courier",
};
