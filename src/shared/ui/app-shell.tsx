"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Moon,
  Search,
  Sparkles,
  Sun,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { ROLE_LABELS, type Role, type SessionUser } from "@/shared/types/domain";
import { cn } from "@/shared/lib/utils";
import { useTheme } from "@/shared/ui/theme-provider";
import { MouseAura } from "@/shared/ui/mouse-aura";
import { Badge, Button } from "@/shared/ui/primitives";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER", "CHEF", "COURIER"],
  },
  {
    href: "/orders",
    label: "Order List",
    icon: ClipboardList,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER", "CHEF", "COURIER"],
  },
  {
    href: "/menu",
    label: "Foods & Menu",
    icon: UtensilsCrossed,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER", "CHEF"],
  },
  {
    href: "/wallet",
    label: "Wallet",
    icon: Wallet,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN"],
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: CalendarDays,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"],
  },
  {
    href: "/chat",
    label: "Chat",
    icon: MessageSquare,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"],
  },
  {
    href: "/restaurants",
    label: "Tenants & Staff",
    icon: Building2,
    roles: ["SUPER_ADMIN", "RESTAURANT_ADMIN"],
  },
];

export function AppShell({
  user,
  onSignOut,
  children,
}: {
  user: SessionUser;
  onSignOut: () => void;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const initials = user.fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#EEF2F6] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Interactive Cursor-Tracking Mouse Aura */}
      <MouseAura />

      {/* Vivid Moving Ambient Aura Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-aura-float absolute -top-24 right-[6%] h-[420px] w-[420px] rounded-full bg-emerald-400/35 blur-[95px] dark:bg-[#00B074]/30" />
        <div className="animate-aura-float-reverse absolute bottom-[-10%] left-[14%] h-[400px] w-[400px] rounded-full bg-sky-400/30 blur-[95px] dark:bg-sky-500/25" />
        <div className="animate-aura-float absolute top-[35%] left-[48%] h-[340px] w-[340px] rounded-full bg-teal-300/25 blur-[90px] dark:bg-emerald-500/20" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/60 bg-white/75 px-4 py-6 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/75 lg:flex">
          <div className="mb-8 px-3">
            <div className="flex items-center gap-2.5">
              <span className="animate-aura-pulse flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00B074] to-[#008C5C] text-xl font-extrabold text-white shadow-aura">
                S
              </span>
              <div>
                <div className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Sedap<span className="text-[#00B074]">.</span>
                </div>
                <p className="text-[11px] font-medium text-slate-400">
                  Modern Admin Dashboard
                </p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-[#E7F7F1]/90 font-semibold text-[#00B074] shadow-[0_6px_18px_-6px_rgba(0,176,116,0.35)] dark:bg-emerald-950/70 dark:text-emerald-300"
                      : "text-slate-500 hover:translate-x-1 hover:bg-white/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#00B074] shadow-[0_0_14px_#00B074]" />
                  )}
                  <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="relative mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#00B074] via-[#00A36B] to-[#007B52] p-4 text-white shadow-aura">
            <div className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/20 blur-xl" />
            <div className="relative flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider opacity-90">
              <Sparkles className="h-3.5 w-3.5" />
              Active Tenant
            </div>
            <p className="relative mt-1 text-sm font-bold">
              {user.restaurantName || "Platform Global View"}
            </p>
            <p className="relative mt-1 text-[11px] opacity-85">
              Multi-Tenant SaaS • {user.timezone || "Asia/Tashkent"}
            </p>
            <Link
              href="/menu"
              className="relative mt-3 inline-flex rounded-xl bg-white/20 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/30"
            >
              + Manage Menus
            </Link>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/60 bg-white/65 px-6 py-3.5 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/70">
            <div className="flex items-center gap-3">
              <div className="relative hidden w-72 md:block">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  readOnly
                  placeholder="Search orders, dishes, guests..."
                  onClick={() => (window.location.href = "/orders")}
                  className="h-10 w-full cursor-pointer rounded-xl border border-slate-200/80 bg-white/80 pl-10 pr-4 text-xs text-slate-600 transition-all hover:border-[#00B074]/60 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                />
              </div>
              <Badge tone="success" pulse className="hidden sm:inline-flex">
                Live Workspace
              </Badge>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00B074] font-bold text-white shadow-aura">
                S
              </span>
              <span className="font-bold">Sedap.</span>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/orders"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-sky-100 hover:shadow-sm dark:bg-sky-950/60 dark:text-sky-300"
                title="Orders"
              >
                <Bell className="h-4 w-4" />
              </Link>
              {["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"].includes(user.role) && (
                <Link
                  href="/chat"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#00B074] transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-100 hover:shadow-sm dark:bg-emerald-950/60 dark:text-emerald-300"
                  title="Customer Chat"
                >
                  <MessageSquare className="h-4 w-4" />
                </Link>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="h-9 w-9 p-0"
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </Button>

              <div className="ml-1 flex items-center gap-2.5 border-l border-slate-200 pl-3 dark:border-slate-700">
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Hello, {user.fullName.split(" ")[0]}
                  </p>
                  <Badge tone="success" className="mt-0.5 text-[10px]">
                    {ROLE_LABELS[user.role]}
                  </Badge>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#00B074] to-[#009160] text-xs font-bold text-white shadow-aura">
                  {initials || "SD"}
                </div>
                <Button variant="ghost" size="sm" onClick={onSignOut} title="Sign Out">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </header>

          {/* Mobile quick nav */}
          <div className="flex gap-2 overflow-x-auto border-b border-slate-200/70 bg-white/80 px-4 py-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 lg:hidden">
            {visibleItems.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-[#E7F7F1] text-[#008C5C] dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "text-slate-600 dark:text-slate-300"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <main key={pathname} className="animate-fade-up flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
