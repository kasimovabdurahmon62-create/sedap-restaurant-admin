"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { MessageSquarePlus, Send } from "lucide-react";
import { apiRequest } from "@/shared/lib/api-client";
import { formatDateTime } from "@/shared/lib/format";
import type { ChatSenderType, SessionUser } from "@/shared/types/domain";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
} from "@/shared/ui/primitives";

interface ChatMessageRecord {
  id: string;
  conversationId: string;
  senderType: ChatSenderType;
  body: string;
  createdAt: string;
  sender?: { id: string; fullName: string } | null;
}

interface ConversationSummary {
  id: string;
  restaurantId: string;
  customerName: string;
  customerRef: string;
  status: string;
  messages: ChatMessageRecord[];
}

export function ChatView({ user }: { user: SessionUser }) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [senderMode, setSenderMode] = useState<"STAFF" | "CUSTOMER">("STAFF");
  const [newName, setNewName] = useState("");
  const [newRef, setNewRef] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const timezone = user.timezone ?? "Asia/Tashkent";

  const loadConversations = useCallback(async () => {
    const res = await apiRequest<{ conversations: ConversationSummary[] }>(
      "/api/chat/conversations"
    );
    setConversations(res.conversations);
    if (!activeId && res.conversations[0]) {
      setActiveId(res.conversations[0].id);
    }
  }, [activeId]);

  useEffect(() => {
    loadConversations().catch((e) => setError(e.message));
  }, [loadConversations]);

  useEffect(() => {
    if (!activeId) return;
    apiRequest<{ conversation: ConversationSummary }>(
      `/api/chat/conversations/${activeId}/messages`
    )
      .then((res) => setMessages(res.conversation.messages))
      .catch((e) => setError(e.message));
  }, [activeId]);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4001";
    const socket = io(wsUrl, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setWsConnected(true);
      if (user.restaurantId) {
        socket.emit("join:restaurant", user.restaurantId);
      }
      if (activeId) {
        socket.emit("join:conversation", activeId);
      }
    });

    socket.on("disconnect", () => setWsConnected(false));

    socket.on("chat:message", (msg: ChatMessageRecord) => {
      if (msg.conversationId === activeId) {
        setMessages((prev) =>
          prev.some((existing) => existing.id === msg.id) ? prev : [...prev, msg]
        );
      }
      loadConversations().catch(() => {});
    });

    return () => {
      socket.disconnect();
    };
  }, [activeId, user.restaurantId, loadConversations]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    setError(null);
    try {
      const res = await apiRequest<{ message: ChatMessageRecord }>(
        `/api/chat/conversations/${activeId}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ body: draft, senderType: senderMode }),
        }
      );
      setMessages((prev) =>
        prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message]
      );
      setDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    }
  }

  async function handleCreateConversation(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await apiRequest<{ conversation: ConversationSummary }>(
        "/api/chat/conversations",
        {
          method: "POST",
          body: JSON.stringify({
            customerName: newName,
            customerRef: newRef,
            initialMessage: "Conversation started from admin desk.",
          }),
        }
      );
      setNewName("");
      setNewRef("");
      await loadConversations();
      setActiveId(res.conversation.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start conversation");
    }
  }

  const activeConv = conversations.find((c) => c.id === activeId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Customer Chat</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time customer & staff messaging via Socket.IO microservice.
          </p>
        </div>
        <Badge tone={wsConnected ? "success" : "warning"} pulse={wsConnected}>
          {wsConnected ? "WebSocket Live" : "WebSocket Offline (REST Fallback)"}
        </Badge>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Conversation List */}
        <Card>
          <CardHeader>
            <CardTitle>Conversations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleCreateConversation} className="space-y-2 border-b border-slate-100 pb-4 dark:border-slate-800">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Customer name"
                required
              />
              <div className="flex gap-2">
                <Input
                  value={newRef}
                  onChange={(e) => setNewRef(e.target.value)}
                  placeholder="+99890..."
                  required
                />
                <Button type="submit" size="sm" aria-label="Start conversation">
                  <MessageSquarePlus className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveId(conv.id)}
                  className={`w-full rounded-xl p-3 text-left transition-colors ${
                    conv.id === activeId
                      ? "bg-[#E7F7F1] text-[#008C5C] dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="text-sm font-semibold">{conv.customerName}</div>
                  <div className="text-xs opacity-75">{conv.customerRef}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Thread */}
        <Card className="flex flex-col lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <CardTitle>
              {activeConv ? activeConv.customerName : "Select a conversation"}
            </CardTitle>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Send as:</span>
              <button
                type="button"
                onClick={() =>
                  setSenderMode((m) => (m === "STAFF" ? "CUSTOMER" : "STAFF"))
                }
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium dark:bg-slate-800"
              >
                {senderMode === "STAFF" ? "Staff Reply" : "Customer Simulator"}
              </button>
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {messages.map((msg) => {
                const isStaff = msg.senderType === "STAFF";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isStaff ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                        isStaff
                          ? "bg-[#00B074] text-white"
                          : "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {msg.body}
                    </div>
                    <span className="mt-1 text-[10px] text-slate-400">
                      {isStaff ? msg.sender?.fullName || "Staff" : "Customer"} •{" "}
                      {formatDateTime(msg.createdAt, timezone)}
                    </span>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  senderMode === "STAFF"
                    ? "Reply to customer..."
                    : "Simulate incoming customer message..."
                }
              />
              <Button type="submit" disabled={!activeId}>
                <Send className="h-4 w-4" />
                Send
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
