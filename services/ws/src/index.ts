import http from "node:http";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";

const port = Number(process.env.WS_PORT || 4001);
const internalSecret =
  process.env.WS_INTERNAL_SECRET || "sedap-dev-ws-internal-secret-2026";
const allowedOrigin = process.env.AUTH_URL || "http://localhost:3000";

const app = express();
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  socket.on("join:restaurant", (restaurantId: string) => {
    if (typeof restaurantId === "string" && restaurantId.trim()) {
      socket.join(`restaurant:${restaurantId}`);
    }
  });

  socket.on("join:conversation", (conversationId: string) => {
    if (typeof conversationId === "string" && conversationId.trim()) {
      socket.join(`conversation:${conversationId}`);
    }
  });

  socket.on("leave:conversation", (conversationId: string) => {
    if (typeof conversationId === "string" && conversationId.trim()) {
      socket.leave(`conversation:${conversationId}`);
    }
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "sedap-ws" });
});

app.post("/emit", (req, res) => {
  const secret = req.header("x-ws-secret");
  if (secret !== internalSecret) {
    res.status(401).json({ error: "Unauthorized internal emit request" });
    return;
  }

  const { restaurantId, conversationId, event, payload } = req.body as {
    restaurantId?: string;
    conversationId?: string;
    event?: string;
    payload?: unknown;
  };

  if (!event || typeof event !== "string") {
    res.status(400).json({ error: "Missing event name" });
    return;
  }

  if (conversationId) {
    io.to(`conversation:${conversationId}`).emit(event, payload);
  }
  if (restaurantId) {
    io.to(`restaurant:${restaurantId}`).emit(event, payload);
  }

  res.json({ emitted: true });
});

httpServer.listen(port, () => {
  console.log(`[sedap-ws] Socket.IO server listening on port ${port}`);
});
