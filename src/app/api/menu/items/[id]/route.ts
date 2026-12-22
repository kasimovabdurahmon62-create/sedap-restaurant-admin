import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/server/auth-guard";
import { handleApiError } from "@/server/errors";
import { deleteMenuItem, updateMenuItem } from "@/server/services/menu.service";
import { menuItemPatchSchema } from "@/server/validators";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = menuItemPatchSchema.parse(body);
    const item = await updateMenuItem(user, id, parsed);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireSession();
    const { id } = await context.params;
    const result = await deleteMenuItem(user, id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
