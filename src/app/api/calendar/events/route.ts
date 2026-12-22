import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createCalendarEvent, listCalendarEvents } from "@/server/services/calendar.service";
import { calendarEventSchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const events = await listCalendarEvents(user, restaurantId);
    return NextResponse.json({ events });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = calendarEventSchema.parse(body);
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const event = await createCalendarEvent(user, parsed, restaurantId);
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
