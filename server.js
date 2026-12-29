const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_req, res) => res.json({ ok: true, game: "EXTREME RACING 3D" }));

const rooms = new Map();
const MAX_PLAYERS = 8;

function cleanName(value) {
  return String(value || "Racer").replace(/[<>]/g, "").trim().slice(0, 16) || "Racer";
}
function roomFor(code) {
  if (!rooms.has(code)) rooms.set(code, new Map());
  return rooms.get(code);
}
function snapshot(room) {
  return [...room.entries()].map(([id, p]) => ({ id, ...p }));
}

io.on("connection", socket => {
  socket.on("joinRoom", ({ code, name, car }) => {
    code = String(code || "QUICK").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "QUICK";
    if (socket.data.room) {
      const old = rooms.get(socket.data.room);
      if (old) { old.delete(socket.id); io.to(socket.data.room).emit("players", snapshot(old)); }
      socket.leave(socket.data.room);
    }
    const room = roomFor(code);
    if (room.size >= MAX_PLAYERS && !room.has(socket.id)) {
      socket.emit("roomError", "الغرفة ممتلئة (8 لاعبين).");
      return;
    }
    socket.data.room = code;
    socket.join(code);
    room.set(socket.id, {
      name: cleanName(name),
      car: String(car || "sport").slice(0, 20),
      x: 0, z: 0, rot: 0, speed: 0,
      color: ["#22d3ee", "#fb7185", "#a3e635", "#fbbf24", "#a78bfa"][room.size % 5]
    });
    io.to(code).emit("players", snapshot(room));
    socket.emit("joined", { code, id: socket.id });
  });

  socket.on("drive", data => {
    const code = socket.data.room;
    if (!code) return;
    const room = rooms.get(code);
    const p = room && room.get(socket.id);
    if (!p || !data) return;
    // Server accepts bounded state updates; client remains responsible for local prediction.
    p.x = Math.max(-250, Math.min(250, Number(data.x) || 0));
    p.z = Math.max(-250, Math.min(250, Number(data.z) || 0));
    p.rot = Number(data.rot) || 0;
    p.speed = Math.max(0, Math.min(260, Number(data.speed) || 0));
    socket.to(code).emit("playerMoved", { id: socket.id, ...p });
  });

  socket.on("disconnect", () => {
    const code = socket.data.room;
    if (!code) return;
    const room = rooms.get(code);
    if (room) {
      room.delete(socket.id);
      io.to(code).emit("players", snapshot(room));
      if (!room.size) rooms.delete(code);
    }
  });
});

server.listen(PORT, "0.0.0.0", () => console.log(`EXTREME RACING 3D running on ${PORT}`));
