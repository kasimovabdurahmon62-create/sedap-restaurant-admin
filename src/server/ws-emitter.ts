export async function emitWsEvent(params: {
  restaurantId?: string;
  conversationId?: string;
  event: string;
  payload: unknown;
}) {
  const wsUrl = process.env.WS_URL || process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4001";
  const secret = process.env.WS_INTERNAL_SECRET || "sedap-dev-ws-internal-secret-2026";

  try {
    await fetch(`${wsUrl}/emit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-ws-secret": secret,
      },
      body: JSON.stringify(params),
      cache: "no-store",
    });
  } catch (error) {
    // WebSocket service may be offline during isolated tests or single-process runs.
    console.warn("[ws-emitter] Failed to deliver event to WS service:", error);
  }
}
