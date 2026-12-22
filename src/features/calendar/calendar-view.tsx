"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CalendarDays, Trash2 } from "lucide-react";
import { apiRequest, ApiError } from "@/shared/lib/api-client";
import { formatDateTime } from "@/shared/lib/format";
import type { CalendarEventType, SessionUser } from "@/shared/types/domain";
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

interface CalendarEventRecord {
  id: string;
  type: CalendarEventType;
  title: string;
  guestCount?: number | null;
  startsAt: string;
  endsAt: string;
  status: string;
  order?: { id: string; orderNumber: string } | null;
}

const TYPE_LABELS: Record<CalendarEventType, string> = {
  RESERVATION: "Table Reservation",
  ORDER_SCHEDULE: "Scheduled Order",
  KITCHEN_DELIVERY: "Kitchen / Delivery",
};

export function CalendarView({ user }: { user: SessionUser }) {
  const [events, setEvents] = useState<CalendarEventRecord[]>([]);
  const [type, setType] = useState<CalendarEventType>("RESERVATION");
  const [title, setTitle] = useState("");
  const [guestCount, setGuestCount] = useState("4");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const timezone = user.timezone ?? "Asia/Tashkent";

  const loadEvents = useCallback(async () => {
    const res = await apiRequest<{ events: CalendarEventRecord[] }>("/api/calendar/events");
    setEvents(res.events);
  }, []);

  useEffect(() => {
    loadEvents().catch((e) => setError(e.message));
  }, [loadEvents]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    try {
      await apiRequest("/api/calendar/events", {
        method: "POST",
        body: JSON.stringify({
          type,
          title,
          guestCount: guestCount ? Number(guestCount) : null,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
        }),
      });
      setTitle("");
      setStartsAt("");
      setEndsAt("");
      await loadEvents();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      }
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiRequest(`/api/calendar/events/${id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Calendar & Schedule</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage table reservations, scheduled orders, and kitchen/delivery shifts ({timezone}).
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Schedule New Event</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-5">
            <div className="space-y-1">
              <Label>Type</Label>
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as CalendarEventType)}
              >
                <option value="RESERVATION">Table Reservation</option>
                <option value="ORDER_SCHEDULE">Scheduled Order</option>
                <option value="KITCHEN_DELIVERY">Kitchen / Delivery</option>
              </Select>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Table #2 — Dinner Booking"
                required
              />
              {fieldErrors.title && (
                <p className="text-xs text-rose-600">{fieldErrors.title[0]}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label>Guests</Label>
              <Input
                type="number"
                min={1}
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Start Time</Label>
              <Input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>End Time</Label>
              <Input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                required
              />
              {fieldErrors.endsAt && (
                <p className="text-xs text-rose-600">{fieldErrors.endsAt[0]}</p>
              )}
            </div>
            <div className="flex items-end sm:col-span-3">
              <Button type="submit">Add to Calendar</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {events.map((ev) => (
          <Card key={ev.id}>
            <CardContent className="flex h-full flex-col justify-between gap-3 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge tone="info">{TYPE_LABELS[ev.type]}</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(ev.id)}
                    aria-label={`Delete ${ev.title}`}
                  >
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
                <h4 className="font-semibold">{ev.title}</h4>
                {ev.guestCount && (
                  <p className="text-xs text-slate-500">Guests: {ev.guestCount}</p>
                )}
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
                <CalendarDays className="h-4 w-4 text-[#00B074]" />
                <span>
                  {formatDateTime(ev.startsAt, timezone)} →{" "}
                  {formatDateTime(ev.endsAt, timezone)}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
