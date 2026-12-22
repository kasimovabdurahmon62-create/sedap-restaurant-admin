import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { createConversation, listConversations } from "@/server/services/chat.service";
import { createConversationSchema } from "@/server/validators";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const conversations = await listConversations(user, restaurantId);
    return NextResponse.json({ conversations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = await req.json();
    const parsed = createConversationSchema.parse(body);
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const conversation = await createConversation(user, parsed, restaurantId);
    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
