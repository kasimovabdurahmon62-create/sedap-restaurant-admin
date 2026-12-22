import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { transitionOrderStatus } from "@/server/services/orders.service";
import { updateOrderStatusSchema } from "@/server/validators";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateOrderStatusSchema.parse(body);
    const order = await transitionOrderStatus(
      user,
      id,
      parsed.status,
      parsed.courierId
    );
    return NextResponse.json({ order });
  } catch (error) {
    return handleApiError(error);
  }
}
