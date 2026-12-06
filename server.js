"use strict";
const path = require("node:path");
const http = require("node:http");
const { randomUUID } = require("node:crypto");
const express = require("express");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const ROOT_DIR = __dirname;

app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "emo-shift-travel" });
});

// Block direct access to server internals and dotfiles
app.use(["/server", "/package.json", "/package-lock.json", "/server.js"], (_req, res) => {
  res.status(404).sendFile(path.join(ROOT_DIR, "404.html"));
});

app.use(
  express.static(ROOT_DIR, {
    extensions: ["html"],
    index: "index.html",
    dotfiles: "ignore",
  })
);

app.use((_req, res) => {
  res.status(404).sendFile(path.join(ROOT_DIR, "404.html"));
});

const httpServer = http.createServer(app);

// Multiplexed WebSocket relay (from server/relay.js) on port 3000
const rooms = new Map();
const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 4096,
  perMessageDeflate: false,
});

httpServer.on("upgrade", (req, socket, head) => {
  const allowed = process.env.ALLOWED_ORIGIN;
  if (allowed && req.headers.origin !== allowed) {
    socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
});

function send(ws, msg) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function leave(ws) {
  const room = ws.room && rooms.get(ws.room);
  if (!room) return;
  room.delete(ws);
  for (const peer of room) send(peer, { type: "peer_left" });
  if (room.size === 0) rooms.delete(ws.room);
  ws.room = null;
}

wss.on("connection", (ws) => {
  ws.id = randomUUID();
  ws.room = null;
  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      send(ws, { type: "error", message: "Mensaje inválido." });
      return;
    }
    if (!ws.room) {
      if (
        msg.type !== "join" ||
        !/^[A-Z0-9_-]{4,16}$/.test(String(msg.room || "")) ||
        !["host", "join"].includes(msg.role)
      ) {
        send(ws, { type: "error", message: "Sala o rol inválido." });
        return;
      }
      let room = rooms.get(msg.room);
      if (msg.role === "host") {
        if (room) {
          send(ws, { type: "error", message: "Ese código ya está ocupado." });
          return;
        }
        room = new Set();
        rooms.set(msg.room, room);
      } else if (!room) {
        send(ws, {
          type: "error",
          message: "La sala no existe; el anfitrión debe crearla primero.",
        });
        return;
      }
      if (room.size >= 2) {
        send(ws, { type: "error", message: "La sala ya está completa." });
        return;
      }
      ws.room = msg.room;
      ws.role = msg.role;
      room.add(ws);
      send(ws, { type: "joined", role: msg.role, room: msg.room });
      for (const peer of room) {
        if (peer !== ws) send(peer, { type: "peer_joined" });
      }
      return;
    }
    if (msg.type === "state" && msg.player && typeof msg.player === "object") {
      const room = rooms.get(ws.room);
      if (!room) return;
      const payload = { type: "state", role: ws.role, player: msg.player };
      for (const peer of room) {
        if (peer !== ws) send(peer, payload);
      }
    }
  });
  ws.on("close", () => leave(ws));
  ws.on("error", () => leave(ws));
});

const port = Math.max(1, Math.min(65535, Number(process.env.PORT) || 3000));
httpServer.listen(port, "0.0.0.0", () => {
  console.log(`EMO-SHIFT TRAVEL server listening on http://0.0.0.0:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    for (const ws of wss.clients) ws.close();
    httpServer.close(() => process.exit(0));
  });
}
