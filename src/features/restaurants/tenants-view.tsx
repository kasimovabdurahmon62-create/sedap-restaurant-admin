"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/shared/lib/api-client";
import { formatCurrency } from "@/shared/lib/format";
import { ROLE_LABELS, type Currency, type Role, type SessionUser } from "@/shared/types/domain";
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

interface RestaurantRecord {
  id: string;
  name: string;
  slug: string;
  currency: Currency;
  timezone: string;
  isActive: boolean;
  wallet?: { balance: number; currency: Currency } | null;
  _count: { users: number; orders: number; menuItems: number };
}

interface StaffRecord {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  restaurant?: { name: string } | null;
}

export function TenantsView({ user }: { user: SessionUser }) {
  const [restaurants, setRestaurants] = useState<RestaurantRecord[]>([]);
  const [staff, setStaff] = useState<StaffRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Create restaurant form (Super Admin)
  const [rName, setRName] = useState("");
  const [rSlug, setRSlug] = useState("");
  const [rAdminName, setRAdminName] = useState("");
  const [rAdminEmail, setRAdminEmail] = useState("");
  const [rAdminPassword, setRAdminPassword] = useState("Admin123!");

  // Create staff form
  const [sName, setSName] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPassword, setSPassword] = useState("Admin123!");
  const [sRole, setSRole] = useState<Exclude<Role, "SUPER_ADMIN">>("CASHIER");
  const [sRestaurantId, setSRestaurantId] = useState(user.restaurantId || "");

  const loadAll = useCallback(async () => {
    const [rRes, sRes] = await Promise.all([
      apiRequest<{ restaurants: RestaurantRecord[] }>("/api/restaurants"),
      apiRequest<{ staff: StaffRecord[] }>("/api/staff"),
    ]);
    setRestaurants(rRes.restaurants);
    setStaff(sRes.staff);
    if (!sRestaurantId && rRes.restaurants[0]) {
      setSRestaurantId(rRes.restaurants[0].id);
    }
  }, [sRestaurantId]);

  useEffect(() => {
    loadAll().catch((e) => setError(e.message));
  }, [loadAll]);

  async function handleCreateRestaurant(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest("/api/restaurants", {
        method: "POST",
        body: JSON.stringify({
          name: rName,
          slug: rSlug,
          currency: "UZS",
          timezone: "Asia/Tashkent",
          adminName: rAdminName,
          adminEmail: rAdminEmail,
          adminPassword: rAdminPassword,
        }),
      });
      setRName("");
      setRSlug("");
      setRAdminName("");
      setRAdminEmail("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create restaurant");
    }
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest("/api/staff", {
        method: "POST",
        body: JSON.stringify({
          fullName: sName,
          email: sEmail,
          password: sPassword,
          role: sRole,
          ...(user.role === "SUPER_ADMIN" ? { restaurantId: sRestaurantId } : {}),
        }),
      });
      setSName("");
      setSEmail("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add staff member");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Tenants & Staff</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Multi-tenant restaurant onboarding and role-based staff directory.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      {user.role === "SUPER_ADMIN" && (
        <Card>
          <CardHeader>
            <CardTitle>Onboard New Restaurant Tenant</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateRestaurant} className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Restaurant Name</Label>
                <Input
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  placeholder="Rayhon Kitchen"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Slug</Label>
                <Input
                  value={rSlug}
                  onChange={(e) => setRSlug(e.target.value)}
                  placeholder="rayhon-kitchen"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Admin Full Name</Label>
                <Input
                  value={rAdminName}
                  onChange={(e) => setRAdminName(e.target.value)}
                  placeholder="Kamola Alieva"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Admin Email</Label>
                <Input
                  type="email"
                  value={rAdminEmail}
                  onChange={(e) => setRAdminEmail(e.target.value)}
                  placeholder="admin@rayhon.uz"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Initial Password</Label>
                <Input
                  type="password"
                  value={rAdminPassword}
                  onChange={(e) => setRAdminPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  Create Tenant
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {restaurants.map((r) => (
          <Card key={r.id}>
            <CardContent className="space-y-2 p-5">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-semibold">{r.name}</h4>
                <Badge tone="success">{r.isActive ? "Active" : "Inactive"}</Badge>
              </div>
              <p className="text-xs text-slate-500">
                Slug: {r.slug} • Timezone: {r.timezone}
              </p>
              <div className="flex flex-wrap gap-3 pt-2 text-xs font-medium">
                <span>Staff: {r._count.users}</span>
                <span>Orders: {r._count.orders}</span>
                <span>Menu: {r._count.menuItems}</span>
                <span>
                  Wallet: {formatCurrency(r.wallet?.balance ?? 0, r.wallet?.currency ?? r.currency)}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Staff Member</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleCreateStaff} className="grid gap-3 sm:grid-cols-5">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                placeholder="Akmal Yusupov"
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input
                type="email"
                value={sEmail}
                onChange={(e) => setSEmail(e.target.value)}
                placeholder="akmal@sedap.uz"
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Role</Label>
              <Select
                value={sRole}
                onChange={(e) => setSRole(e.target.value as Exclude<Role, "SUPER_ADMIN">)}
              >
                <option value="CASHIER">Cashier</option>
                <option value="CHEF">Chef</option>
                <option value="COURIER">Courier</option>
                <option value="RESTAURANT_ADMIN">Restaurant Admin</option>
              </Select>
            </div>
            {user.role === "SUPER_ADMIN" ? (
              <div className="space-y-1">
                <Label>Restaurant</Label>
                <Select
                  value={sRestaurantId}
                  onChange={(e) => setSRestaurantId(e.target.value)}
                >
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Select>
              </div>
            ) : (
              <div className="space-y-1">
                <Label>Password</Label>
                <Input
                  type="password"
                  value={sPassword}
                  onChange={(e) => setSPassword(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Add Staff
              </Button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500 dark:border-slate-800">
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Restaurant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staff.map((member) => (
                  <tr key={member.id}>
                    <td className="py-2.5 font-medium">{member.fullName}</td>
                    <td className="py-2.5 text-slate-500">{member.email}</td>
                    <td className="py-2.5">
                      <Badge tone="info">{ROLE_LABELS[member.role]}</Badge>
                    </td>
                    <td className="py-2.5 text-xs text-slate-500">
                      {member.restaurant?.name || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
