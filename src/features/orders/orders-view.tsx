"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { apiRequest } from "@/shared/lib/api-client";
import { formatCurrency, formatDateTime } from "@/shared/lib/format";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TRANSITIONS,
  ROLE_ALLOWED_ORDER_TARGETS,
  type Currency,
  type OrderStatus,
  type SessionUser,
} from "@/shared/types/domain";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/shared/ui/primitives";

interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  restaurant?: { name: string; currency: Currency; timezone: string };
  courier?: { fullName: string } | null;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    menuItem: { id: string; name: string };
  }>;
}

interface MenuItemOption {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
}

const STATUS_FILTERS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "ON_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export function OrdersView({ user }: { user: SessionUser }) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemOption[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedMenuId, setSelectedMenuId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const currency: Currency = user.currency ?? "UZS";
  const timezone = user.timezone ?? "Asia/Tashkent";
  const canCreateOrder = ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"].includes(user.role);

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    const data = await apiRequest<{ orders: OrderRecord[] }>(`/api/orders?${params.toString()}`);
    setOrders(data.orders);
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders().catch((e) => setError(e.message));
  }, [loadOrders]);

  useEffect(() => {
    if (canCreateOrder) {
      apiRequest<{ items: MenuItemOption[] }>("/api/menu/items")
        .then((res) => {
          const available = res.items.filter((m) => m.isAvailable);
          setMenuItems(available);
          if (available[0]) setSelectedMenuId(available[0].id);
        })
        .catch(() => {});
    }
  }, [canCreateOrder]);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setError(null);
    setBusyId(orderId);
    try {
      const res = await apiRequest<{ order: OrderRecord }>(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName,
          customerPhone,
          items: [{ menuItemId: selectedMenuId, quantity: Number(quantity) }],
        }),
      });
      setShowCreate(false);
      setCustomerName("");
      setCustomerPhone("");
      setQuantity(1);
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Order List</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track live orders and progress statuses based on your role ({user.role}).
          </p>
        </div>
        {canCreateOrder && (
          <Button onClick={() => setShowCreate((v) => !v)}>
            <Plus className="h-4 w-4" />
            New Order
          </Button>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      {showCreate && (
        <Card>
          <CardHeader>
            <CardTitle>Create Order</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateOrder} className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1">
                <Label>Customer Name</Label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aziza Karimova"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+998901234567"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Dish</Label>
                <Select
                  value={selectedMenuId}
                  onChange={(e) => setSelectedMenuId(e.target.value)}
                >
                  {menuItems.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({formatCurrency(m.price, currency)})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <div className="w-24 space-y-1">
                  <Label>Qty</Label>
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                </div>
                <Button type="submit" className="flex-1">
                  Save
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === st
                  ? "bg-[#00B074] text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {st === "ALL" ? "All" : ORDER_STATUS_LABELS[st]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or customer..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Orders Grid + Detail Split */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500 dark:border-slate-800">
                    <th className="p-4">Order #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {orders.map((order) => {
                    const validTargets = ORDER_STATUS_TRANSITIONS[order.status].filter((t) =>
                      ROLE_ALLOWED_ORDER_TARGETS[user.role].includes(t)
                    );
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="p-4 font-semibold">{order.orderNumber}</td>
                        <td className="p-4">
                          <div>{order.customerName}</div>
                          <div className="text-xs text-slate-400">{order.customerPhone}</div>
                        </td>
                        <td className="p-4">
                          <Badge
                            pulse={
                              order.status === "PENDING" ||
                              order.status === "PREPARING" ||
                              order.status === "ON_DELIVERY"
                            }
                            tone={
                              order.status === "DELIVERED"
                                ? "success"
                                : order.status === "CANCELLED"
                                ? "danger"
                                : "info"
                            }
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </Badge>
                        </td>
                        <td className="p-4 font-medium">
                          {formatCurrency(order.totalAmount, currency)}
                        </td>
                        <td className="p-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-wrap gap-1.5">
                            {validTargets.map((target) => (
                              <Button
                                key={target}
                                size="sm"
                                variant={target === "CANCELLED" ? "danger" : "secondary"}
                                disabled={busyId === order.id}
                                onClick={() => handleStatusChange(order.id, target)}
                              >
                                {ORDER_STATUS_LABELS[target]}
                              </Button>
                            ))}
                            {validTargets.length === 0 && (
                              <span className="text-xs text-slate-400">No actions</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-sm text-slate-400">
                        No orders match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {selectedOrder ? `Order ${selectedOrder.orderNumber}` : "Order Detail"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedOrder ? (
              <p className="text-sm text-slate-400">
                Select any order row to inspect items, timestamps, and courier assignment.
              </p>
            ) : (
              <div className="space-y-4 text-sm">
                <div className="space-y-1">
                  <p className="font-medium">{selectedOrder.customerName}</p>
                  <p className="text-xs text-slate-500">{selectedOrder.customerPhone}</p>
                  <p className="text-xs text-slate-500">
                    Created: {formatDateTime(selectedOrder.createdAt, timezone)}
                  </p>
                  {selectedOrder.courier && (
                    <p className="text-xs text-[#00B074]">
                      Courier: {selectedOrder.courier.fullName}
                    </p>
                  )}
                </div>

                <div className="divide-y divide-slate-100 border-y border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2">
                      <span>
                        {item.quantity}x {item.menuItem.name}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(item.unitPrice * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-base font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.totalAmount, currency)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
