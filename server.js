const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, "players.json");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

function loadUsers() {
  try { return JSON.parse(fs.readFileSync(DB, "utf8")); }
  catch { return {}; }
}
function saveUsers(users) { fs.writeFileSync(DB, JSON.stringify(users, null, 2)); }
let users = loadUsers();
const online = new Map();

app.post("/api/register", async (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username))
    return res.status(400).json({ error: "Tên tài khoản phải có 3–16 ký tự, chỉ gồm chữ, số hoặc _." });
  if (password.length < 4) return res.status(400).json({ error: "Mật khẩu cần ít nhất 4 ký tự." });
  const key = username.toLowerCase();
  if (users[key]) return res.status(409).json({ error: "Tên tài khoản đã tồn tại." });
  users[key] = { username, password: await bcrypt.hash(password, 10), level: 1, exp: 0, beli: 0, fruit: null, codes: [], island: "beginner", doubleExpUntil: 0, statPoints: 0, x: 180, y: 220 };
  saveUsers(users);
  res.json({ ok: true, username });
});

app.post("/api/login", async (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");
  const user = users[username.toLowerCase()];
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: "Sai tên tài khoản hoặc mật khẩu." });
  const { password: _, ...safe } = user;
  res.json({ ok: true, player: safe });
});

app.post("/api/save", (req, res) => {
  const { username, level, exp, beli, fruit, codes, island, doubleExpUntil, statPoints, x, y } = req.body || {};
  const user = users[String(username || "").toLowerCase()];
  if (!user) return res.status(401).json({ error: "Tài khoản không hợp lệ." });
  user.level = Math.max(1, Math.min(50, Number(level) || 1));
  user.exp = Math.max(0, Number(exp) || 0);
  user.beli = Math.max(0, Number(beli) || 0);
  user.fruit = ["Lửa", "Nước", "Cây", "Đất", "Nhựa", "Ánh Sáng", "Buddha", "T-Rex", "Rồng"].includes(fruit) ? fruit : null;
  user.island = ["beginner", "treasure", "candy", "dragon"].includes(island) ? island : "beginner";
  user.doubleExpUntil = Math.max(0, Number(doubleExpUntil) || 0);
  user.statPoints = Math.max(0, Number(statPoints) || 0);
  user.codes = Array.isArray(codes) ? codes.slice(0, 20) : [];
  user.x = Number(x) || 180; user.y = Number(y) || 220;
  saveUsers(users);
  res.json({ ok: true });
});

io.on("connection", socket => {
  socket.on("join", ({ username, level, fruit, island }) => {
    if (!username) return;
    socket.data.username = username;
    online.set(socket.id, {
      id: socket.id, username, level: Number(level) || 1,
      fruit: fruit || null, island: island || "beginner",
      x: 180, y: 220, direction: "down"
    });
    socket.emit("world", [...online.values()]);
    socket.broadcast.emit("player-joined", online.get(socket.id));
  });
  socket.on("move", data => {
    const p = online.get(socket.id);
    if (!p) return;
    p.x = Math.max(24, Math.min(976, Number(data.x) || p.x));
    p.y = Math.max(24, Math.min(576, Number(data.y) || p.y));
    p.island = ["beginner", "treasure", "candy", "dragon"].includes(data.island) ? data.island : "beginner";
    p.direction = data.direction || "down";
    socket.broadcast.emit("player-moved", p);
  });
  socket.on("chat", data => { const message = String(data.message || "").slice(0, 100); if (message && socket.data.username) io.emit("chat", { username: socket.data.username, message }); });
  socket.on("profile", data => {
    const p = online.get(socket.id);
    if (!p) return;
    p.level = Number(data.level) || 1; p.fruit = data.fruit || null;
    socket.broadcast.emit("player-profile", p);
  });
  socket.on("disconnect", () => {
    const p = online.get(socket.id);
    if (p) { online.delete(socket.id); io.emit("player-left", socket.id); }
  });
});

server.listen(PORT, () => console.log(`Fruit Adventure Online: http://localhost:${PORT}`));
