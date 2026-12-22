import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createMenuItem, listMenu } from "@/server/services/menu.service";
import { menuItemSchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const data = await listMenu(user, restaurantId);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = menuItemSchema.parse(body);
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const item = await createMenuItem(user, parsed, restaurantId);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
