const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "public");
const players = new Map();
const mobs = [
  { id: "slime-a", name: "Slime", x: 430, y: 260, hp: 35, maxHp: 35 },
  { id: "wolf-a", name: "Lobo", x: 690, y: 390, hp: 55, maxHp: 55 },
  { id: "slime-b", name: "Slime", x: 900, y: 220, hp: 35, maxHp: 35 }
];

const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent((req.url || "/").split("?")[0]);
  if (pathname === "/") pathname = "/index.html";
  const file = path.join(ROOT, pathname);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    const ext = path.extname(file);
    const types = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".png":"image/png" };
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream", "Cache-Control":"no-cache" });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function snapshot() {
  return {
    type: "world",
    players: [...players.values()].map(p => ({ id:p.id, name:p.name, className:p.className, x:p.x, y:p.y, level:p.level, hp:p.hp, color:p.color })),
    mobs
  };
}
function broadcast() {
  const data = JSON.stringify(snapshot());
  for (const ws of wss.clients) if (ws.readyState === WebSocket.OPEN) ws.send(data);
}

wss.on("connection", ws => {
  const id = Math.random().toString(36).slice(2, 9);
  ws.on("message", raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === "join") {
      const allowed = ["Guerrero","Mago","Cazador","Paladín","Druida","Chamán"];
      const className = allowed.includes(msg.className) ? msg.className : "Guerrero";
      const p = {
        id, name: String(msg.name || "Aventurero").slice(0,16),
        className, x: 180 + Math.random()*100, y: 180 + Math.random()*100,
        level: 1, hp: 100, color: ({Druida:"#6bd66b", Chamán:"#c58cff", Mago:"#77bfff", Paladín:"#ffe18a", Cazador:"#d7b27c"})[className] || "#e5e5e5"
      };
      players.set(id, p); ws.playerId = id; broadcast();
    }
    if (msg.type === "move" && ws.playerId) {
      const p = players.get(ws.playerId); if (!p) return;
      p.x = Math.max(35, Math.min(1165, Number(msg.x) || p.x));
      p.y = Math.max(35, Math.min(665, Number(msg.y) || p.y));
      broadcast();
    }
    if (msg.type === "attack" && ws.playerId) {
      const p = players.get(ws.playerId); if (!p) return;
      const mob = mobs.find(m => m.id === msg.mobId);
      if (mob && Math.hypot(p.x-mob.x, p.y-mob.y) < 105 && mob.hp > 0) {
        mob.hp = Math.max(0, mob.hp - (p.className === "Mago" || p.className === "Chamán" ? 18 : 14));
        if (mob.hp === 0) setTimeout(() => { mob.hp = mob.maxHp; broadcast(); }, 5000);
      }
      broadcast();
    }
  });
  ws.on("close", () => { if (ws.playerId) players.delete(ws.playerId); broadcast(); });
});
setInterval(broadcast, 1000);
server.listen(PORT, () => console.log(`Dark World Online running on port ${PORT}`));