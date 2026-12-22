import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { getWalletOverview } from "@/server/services/wallet.service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const data = await getWalletOverview(user, restaurantId);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
