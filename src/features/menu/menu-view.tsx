"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Search, Sparkles, Trash2, UtensilsCrossed } from "lucide-react";
import { apiRequest, ApiError } from "@/shared/lib/api-client";
import { formatCurrency } from "@/shared/lib/format";
import type { Currency, SessionUser } from "@/shared/types/domain";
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

interface Category {
  id: string;
  name: string;
  sortOrder: number;
}

interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
  category: { id: string; name: string };
}

function getCategoryAccent(categoryName: string): {
  emoji: string;
  gradient: string;
  glow: string;
} {
  const key = categoryName.toLowerCase();
  if (key.includes("burger")) {
    return {
      emoji: "🍔",
      gradient: "from-amber-400/25 via-orange-300/15 to-transparent",
      glow: "bg-amber-400/25",
    };
  }
  if (key.includes("pizza") || key.includes("flatbread")) {
    return {
      emoji: "🍕",
      gradient: "from-rose-400/25 via-amber-300/15 to-transparent",
      glow: "bg-rose-400/25",
    };
  }
  if (key.includes("salad")) {
    return {
      emoji: "🥗",
      gradient: "from-emerald-400/25 via-lime-300/15 to-transparent",
      glow: "bg-emerald-400/25",
    };
  }
  if (key.includes("dessert")) {
    return {
      emoji: "🍰",
      gradient: "from-pink-400/25 via-purple-300/15 to-transparent",
      glow: "bg-pink-400/25",
    };
  }
  if (key.includes("beverage") || key.includes("drink")) {
    return {
      emoji: "🍹",
      gradient: "from-sky-400/25 via-cyan-300/15 to-transparent",
      glow: "bg-sky-400/25",
    };
  }
  if (key.includes("appetizer") || key.includes("side")) {
    return {
      emoji: "🍤",
      gradient: "from-orange-400/25 via-yellow-300/15 to-transparent",
      glow: "bg-orange-400/25",
    };
  }
  return {
    emoji: "🍽️",
    gradient: "from-[#00B074]/25 via-teal-300/15 to-transparent",
    glow: "bg-[#00B074]/25",
  };
}

export function MenuView({ user }: { user: SessionUser }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const currency: Currency = user.currency ?? "UZS";
  const canEdit = ["SUPER_ADMIN", "RESTAURANT_ADMIN"].includes(user.role);

  const loadMenu = useCallback(async () => {
    const res = await apiRequest<{ categories: Category[]; items: MenuItem[] }>("/api/menu/items");
    setCategories(res.categories);
    setItems(res.items);
    if (!categoryId && res.categories[0]) {
      setCategoryId(res.categories[0].id);
    }
  }, [categoryId]);

  useEffect(() => {
    loadMenu().catch((e) => setError(e.message));
  }, [loadMenu]);

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest("/api/menu/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCatName }),
      });
      setNewCatName("");
      await loadMenu();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    }
  }

  async function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    try {
      await apiRequest("/api/menu/items", {
        method: "POST",
        body: JSON.stringify({
          categoryId,
          name,
          description,
          price: Number(price),
          isAvailable: true,
        }),
      });
      setName("");
      setDescription("");
      setPrice("");
      await loadMenu();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      }
    }
  }

  async function toggleAvailability(item: MenuItem) {
    try {
      const res = await apiRequest<{ item: MenuItem }>(`/api/menu/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      setItems((prev) => prev.map((i) => (i.id === item.id ? res.item : i)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update item");
    }
  }

  async function handleDelete(itemId: string) {
    try {
      await apiRequest(`/api/menu/items/${itemId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot delete dish referenced by orders");
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesCat = activeCategory === "ALL" || item.categoryId === activeCategory;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.name.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const availableCount = items.filter((i) => i.isAvailable).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Foods & Menu</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore {items.length} curated dishes across {categories.length} categories ({availableCount} available now).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/70 bg-white/80 px-3.5 py-2 text-xs font-semibold shadow-card backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80">
            <UtensilsCrossed className="h-4 w-4 text-[#00B074]" />
            <span>{items.length} Total Dishes</span>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search burgers, pizza, tea..."
              className="pl-9"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      {canEdit && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Add Category</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCategory} className="flex gap-2">
                <Input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Grill & Steaks"
                  required
                />
                <Button type="submit">Add</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Add New Dish</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateItem} className="grid gap-3 sm:grid-cols-4">
                <div className="space-y-1">
                  <Label>Category</Label>
                  <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Dish Name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Truffle Burger"
                    required
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-rose-600">{fieldErrors.name[0]}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label>Price ({currency})</Label>
                  <Input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="75000"
                    required
                  />
                  {fieldErrors.price && (
                    <p className="text-xs text-rose-600">{fieldErrors.price[0]}</p>
                  )}
                </div>
                <div className="flex items-end">
                  <Button type="submit" className="w-full">
                    <Plus className="h-4 w-4" /> Add Dish
                  </Button>
                </div>
                <div className="sm:col-span-4">
                  <Input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short ingredients description (optional)"
                  />
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("ALL")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
            activeCategory === "ALL"
              ? "bg-gradient-to-r from-[#00B074] to-[#009462] text-white shadow-aura"
              : "bg-white/80 text-slate-600 hover:-translate-y-0.5 hover:bg-white dark:bg-slate-900/80 dark:text-slate-300"
          }`}
        >
          All ({items.length})
        </button>
        {categories.map((c) => {
          const count = items.filter((i) => i.categoryId === c.id).length;
          const accent = getCategoryAccent(c.name);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCategory(c.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                activeCategory === c.id
                  ? "bg-gradient-to-r from-[#00B074] to-[#009462] text-white shadow-aura"
                  : "bg-white/80 text-slate-600 hover:-translate-y-0.5 hover:bg-white dark:bg-slate-900/80 dark:text-slate-300"
              }`}
            >
              <span>{accent.emoji}</span>
              <span>
                {c.name} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Dishes Grid */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filteredItems.map((item, idx) => {
          const accent = getCategoryAccent(item.category.name);
          return (
            <Card
              key={item.id}
              className="animate-card-pop group"
              style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${accent.gradient} opacity-70 transition-opacity duration-300 group-hover:opacity-100`}
              />
              <div
                className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${accent.glow}`}
              />
              <CardContent className="relative flex h-full flex-col justify-between gap-4 p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/90 text-2xl shadow-sm ring-1 ring-slate-200/70 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 dark:bg-slate-800/90 dark:ring-slate-700">
                        {accent.emoji}
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00B074]">
                          <Sparkles className="h-3 w-3" />
                          {item.category.name}
                        </span>
                        <h4 className="text-base font-bold leading-snug transition-colors group-hover:text-[#00B074]">
                          {item.name}
                        </h4>
                      </div>
                    </div>
                    <Badge tone={item.isAvailable ? "success" : "neutral"} pulse={item.isAvailable}>
                      {item.isAvailable ? "Available" : "Hidden"}
                    </Badge>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.description || "Chef's special preparation with fresh local ingredients."}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {formatCurrency(item.price, currency)}
                  </span>
                  {canEdit && (
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleAvailability(item)}
                      >
                        {item.isAvailable ? "Hide" : "Show"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filteredItems.length === 0 && (
          <Card className="sm:col-span-2 xl:col-span-3">
            <CardContent className="p-8 text-center text-sm text-slate-400">
              No dishes match your filter.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
