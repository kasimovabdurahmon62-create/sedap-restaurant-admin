"use client";

import React, { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  UtensilsCrossed,
  Wallet,
  XCircle,
} from "lucide-react";
import { apiRequest } from "@/shared/lib/api-client";
import { formatCurrency, formatDateTime } from "@/shared/lib/format";
import {
  ORDER_STATUS_LABELS,
  type Currency,
  type OrderStatus,
  type SessionUser,
} from "@/shared/types/domain";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/primitives";

interface AnalyticsData {
  kpis: {
    totalOrders: number;
    totalDelivered: number;
    totalCanceled: number;
    totalRevenue: number;
    menuCount: number;
    upcomingEvents: number;
    walletBalance: number;
  };
  dailySeries: Array<{ date: string; orders: number; revenue: number }>;
  statusBreakdown: Array<{ status: OrderStatus; count: number }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    status: OrderStatus;
    totalAmount: number;
    createdAt: string;
  }>;
}

const PIE_COLORS = ["#00B074", "#2D9CDB", "#F2994A", "#EB5757", "#9B51E0", "#64748B"];

function AnimatedCounter({
  target,
  formatter,
}: {
  target: number;
  formatter?: (val: number) => string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frameId = 0;
    const duration = 700;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(target * eased));
      if (elapsed < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return <>{formatter ? formatter(display) : display}</>;
}

export function DashboardView({ user }: { user: SessionUser }) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currency: Currency = user.currency ?? "UZS";
  const timezone = user.timezone ?? "Asia/Tashkent";

  useEffect(() => {
    apiRequest<AnalyticsData>("/api/analytics")
      .then(setData)
      .catch((err) => setError(err.message || "Failed to load dashboard"));
  }, []);

  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-rose-600">{error}</CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="h-28 animate-pulse bg-slate-100 dark:bg-slate-900" />
        ))}
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Total Orders",
      rawValue: data.kpis.totalOrders,
      delta: "+12% (7d)",
      icon: ClipboardList,
      tone: "bg-emerald-50 text-[#00B074] dark:bg-emerald-950/70",
      aura: "bg-emerald-400/35",
      stagger: "animate-stagger-1",
    },
    {
      label: "Total Delivered",
      rawValue: data.kpis.totalDelivered,
      delta: "Live settled",
      icon: CheckCircle2,
      tone: "bg-sky-50 text-sky-600 dark:bg-sky-950/70",
      aura: "bg-sky-400/35",
      stagger: "animate-stagger-2",
    },
    {
      label: "Total Canceled",
      rawValue: data.kpis.totalCanceled,
      delta: "Tracked",
      icon: XCircle,
      tone: "bg-rose-50 text-rose-600 dark:bg-rose-950/70",
      aura: "bg-rose-400/35",
      stagger: "animate-stagger-3",
    },
    {
      label: "Total Revenue",
      rawValue: data.kpis.totalRevenue,
      format: (v: number) => formatCurrency(v, currency),
      delta: "Wallet synced",
      icon: DollarSign,
      tone: "bg-amber-50 text-amber-600 dark:bg-amber-950/70",
      aura: "bg-amber-400/35",
      stagger: "animate-stagger-4",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Dashboard</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Hi, {user.fullName}. Welcome back to {user.restaurantName || "Sedap"} Admin!
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white/90 px-4 py-2 text-xs font-semibold shadow-card backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900/85">
            <Wallet className="h-4 w-4 text-[#00B074]" />
            <span>Wallet: {formatCurrency(data.kpis.walletBalance, currency)}</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white/90 px-4 py-2 text-xs font-semibold shadow-card backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900/85">
            <UtensilsCrossed className="h-4 w-4 text-sky-500" />
            <span>{data.kpis.menuCount} Dishes</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white/90 px-4 py-2 text-xs font-semibold shadow-card backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900/85">
            <CalendarClock className="h-4 w-4 text-amber-500" />
            <span>{data.kpis.upcomingEvents} Events</span>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className={`animate-fade-up group ${card.stagger}`}>
              <div
                className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100 ${card.aura}`}
              />
              <CardContent className="relative flex items-center gap-4 p-5">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110 ${card.tone}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-2xl font-extrabold text-slate-900 dark:text-white">
                    <AnimatedCounter target={card.rawValue} formatter={card.format} />
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {card.label}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#00B074]">
                    <ArrowUpRight className="h-3 w-3" />
                    {card.delta}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="animate-fade-up animate-stagger-3 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Total Revenue (7-Day Trend)</CardTitle>
            <Badge tone="success" pulse>
              Real-time Sync
            </Badge>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.dailySeries}>
                <defs>
                  <linearGradient id="sedapRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00B074" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#00B074" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.6} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid rgba(226,232,240,0.8)",
                    boxShadow: "0 10px 30px -10px rgba(15,23,42,0.2)",
                  }}
                  formatter={(value: number) => formatCurrency(value, currency)}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#00B074"
                  strokeWidth={3}
                  activeDot={{ r: 6, fill: "#00B074", stroke: "#fff", strokeWidth: 2 }}
                  fill="url(#sedapRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="animate-fade-up animate-stagger-4">
          <CardHeader>
            <CardTitle>Order Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex h-72 flex-col items-center justify-center">
            {data.statusBreakdown.length === 0 ? (
              <p className="text-sm text-slate-400">No orders yet</p>
            ) : (
              <>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.statusBreakdown}
                        dataKey="count"
                        nameKey="status"
                        innerRadius={46}
                        outerRadius={76}
                        paddingAngle={4}
                      >
                        {data.statusBreakdown.map((entry, idx) => (
                          <Cell
                            key={entry.status}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid rgba(226,232,240,0.8)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  {data.statusBreakdown.map((entry, idx) => (
                    <span key={entry.status} className="flex items-center gap-1.5 text-xs">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {ORDER_STATUS_LABELS[entry.status]} ({entry.count})
                    </span>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Orders Bar Chart + Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="animate-fade-up animate-stagger-4">
          <CardHeader>
            <CardTitle>Daily Order Volume</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.6} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid rgba(226,232,240,0.8)",
                  }}
                />
                <Bar dataKey="orders" fill="#2D9CDB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="animate-fade-up animate-stagger-5 lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500 dark:border-slate-800">
                    <th className="py-2.5">Order #</th>
                    <th className="py-2.5">Customer</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 font-semibold">{order.orderNumber}</td>
                      <td className="py-3">{order.customerName}</td>
                      <td className="py-3">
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
                      <td className="py-3 font-medium">
                        {formatCurrency(order.totalAmount, currency)}
                      </td>
                      <td className="py-3 text-xs text-slate-500">
                        {formatDateTime(order.createdAt, timezone)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
