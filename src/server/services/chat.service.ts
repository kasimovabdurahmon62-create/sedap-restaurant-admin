import { ChatSenderType } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { assertTenantMatch, requireRole, resolveTenantId } from "@/server/auth-guard";
import { NotFoundError } from "@/server/errors";
import { emitWsEvent } from "@/server/ws-emitter";
import type { SessionUser } from "@/shared/types/domain";

export async function listConversations(
  user: SessionUser,
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const restaurantId =
    user.role === "SUPER_ADMIN" && !requestedRestaurantId
      ? undefined
      : resolveTenantId(user, requestedRestaurantId);

  return prisma.chatConversation.findMany({
    where: restaurantId ? { restaurantId } : {},
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createConversation(
  user: SessionUser,
  input: { customerName: string; customerRef: string; initialMessage?: string },
  requestedRestaurantId?: string | null
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const restaurantId = resolveTenantId(user, requestedRestaurantId);

  const conversation = await prisma.chatConversation.create({
    data: {
      restaurantId,
      customerName: input.customerName,
      customerRef: input.customerRef,
      status: "OPEN",
      ...(input.initialMessage
        ? {
            messages: {
              create: {
                senderType: ChatSenderType.CUSTOMER,
                body: input.initialMessage,
              },
            },
          }
        : {}),
    },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  await emitWsEvent({
    restaurantId,
    conversationId: conversation.id,
    event: "chat:conversation",
    payload: conversation,
  });

  return conversation;
}

export async function getConversationMessages(user: SessionUser, conversationId: string) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const conversation = await prisma.chatConversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: {
        include: {
          sender: { select: { id: true, fullName: true, role: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  assertTenantMatch(user, conversation.restaurantId);
  return conversation;
}

export async function sendMessage(
  user: SessionUser,
  conversationId: string,
  input: { body: string; senderType: "STAFF" | "CUSTOMER" }
) {
  requireRole(user, ["SUPER_ADMIN", "RESTAURANT_ADMIN", "CASHIER"]);
  const conversation = await prisma.chatConversation.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  assertTenantMatch(user, conversation.restaurantId);

  const message = await prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      senderType: input.senderType === "CUSTOMER" ? ChatSenderType.CUSTOMER : ChatSenderType.STAFF,
      senderId: input.senderType === "STAFF" ? user.id : null,
      body: input.body,
    },
    include: {
      sender: { select: { id: true, fullName: true, role: true } },
    },
  });

  await prisma.chatConversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  });

  await emitWsEvent({
    restaurantId: conversation.restaurantId,
    conversationId: conversation.id,
    event: "chat:message",
    payload: message,
  });

  return message;
}
