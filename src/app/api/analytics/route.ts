import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { getDashboardAnalytics } from "@/server/services/analytics.service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const data = await getDashboardAnalytics(user, restaurantId);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
