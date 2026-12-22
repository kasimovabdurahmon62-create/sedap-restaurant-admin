import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { deleteCalendarEvent } from "@/server/services/calendar.service";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const result = await deleteCalendarEvent(user, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
