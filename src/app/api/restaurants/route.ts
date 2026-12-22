import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createRestaurant, listRestaurants } from "@/server/services/tenant.service";
import { createRestaurantSchema } from "@/server/validators";

export async function GET() {
  try {
    const user = await requireSession();
    const restaurants = await listRestaurants(user);
    return NextResponse.json({ restaurants });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = createRestaurantSchema.parse(body);
    const restaurant = await createRestaurant(user, parsed);
    return NextResponse.json({ restaurant }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
