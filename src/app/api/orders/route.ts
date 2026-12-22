import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createOrder, listOrders } from "@/server/services/orders.service";
import { createOrderSchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const status = req.nextUrl.searchParams.get("status");
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const search = req.nextUrl.searchParams.get("search");
    const orders = await listOrders(user, { status, restaurantId, search });
    return NextResponse.json({ orders });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = createOrderSchema.parse(body);
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const order = await createOrder(user, parsed, restaurantId);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
