import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { getOrderById } from "@/server/services/orders.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const order = await getOrderById(user, id);
    return NextResponse.json({ order });
  } catch (error) {
    return handleApiError(error);
  }
}
