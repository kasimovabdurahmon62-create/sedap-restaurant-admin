import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createStaff, listStaff } from "@/server/services/tenant.service";
import { createStaffSchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const staff = await listStaff(user, restaurantId);
    return NextResponse.json({ staff });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = createStaffSchema.parse(body);
    const staffMember = await createStaff(user, parsed);
    return NextResponse.json({ staffMember }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
