import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createManualDebit } from "@/server/services/wallet.service";
import { walletDebitSchema } from "@/server/validators";

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = walletDebitSchema.parse(body);
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const result = await createManualDebit(user, parsed, restaurantId);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
