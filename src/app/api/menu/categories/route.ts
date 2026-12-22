import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createCategory, listMenu } from "@/server/services/menu.service";
import { createCategorySchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const data = await listMenu(user, restaurantId);
    return NextResponse.json({ categories: data.categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = createCategorySchema.parse(body);
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const category = await createCategory(user, parsed, restaurantId);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
