import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { getConversationMessages, sendMessage } from "@/server/services/chat.service";
import { chatMessageSchema } from "@/server/validators";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const conversation = await getConversationMessages(user, id);
    return NextResponse.json({ conversation });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = chatMessageSchema.parse(body);
    const message = await sendMessage(user, id, parsed);
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
