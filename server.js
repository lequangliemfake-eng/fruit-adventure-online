const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { Pool } = require("pg");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || __dirname;
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB = path.join(DATA_DIR, "players.json");
const pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000, ssl: { rejectUnauthorized: false } }) : null;
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

function loadUsersFromFile() { try { return JSON.parse(fs.readFileSync(DB, "utf8")); } catch { return {}; } }
let users = {};
async function saveUser(key) {
  const user = users[key];
  if (!user) return;
  if (pool) {
    const { password, ...playerData } = user;
    await pool.query(
      `INSERT INTO public.players (username_key, username, password_hash, player_data, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, NOW())
       ON CONFLICT (username_key) DO UPDATE SET username = EXCLUDED.username,
         password_hash = EXCLUDED.password_hash, player_data = EXCLUDED.player_data, updated_at = NOW()`,
      [key, user.username, password, JSON.stringify(playerData)]
    );
    return;
  }
  const temp = DB + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(users, null, 2), { mode: 0o600 });
  fs.renameSync(temp, DB);
}
async function saveUsers() { for (const key of Object.keys(users)) await saveUser(key); }
async function loadUsers() {
  if (!pool) { users = loadUsersFromFile(); return; }
  const result = await pool.query("SELECT username_key, username, password_hash, player_data FROM public.players");
  users = {};
  for (const row of result.rows) users[row.username_key] = { ...row.player_data, username: row.username, password: row.password_hash };
  // Import old local JSON accounts only when the PostgreSQL table is empty.
  if (result.rowCount === 0) {
    const legacy = loadUsersFromFile();
    if (Object.keys(legacy).length) { users = legacy; await saveUsers(); }
  }
}
const sessions = new Map();
const online = new Map();
const styles = ["Võ Combat", "Chân Đen", "Võ Cá", "Võ Điện", "Võ Combat V2", "Chân Đen V2", "Võ Cá V2", "Võ Điện V2", "Võ Thần", "Võ Rồng"];
const races = ["Cá", "Tiên", "Người", "Quỷ", "Người Máy", "Thần"];
const swords = ["Kiếm Bóng Tối", "Kiếm Beli", "Katana", "Kiếm Mặt Trăng"];

const bootstrapReady = (async () => {
  const key = "admin";
  await loadUsers();
  if (!users[key]) {
    users[key] = { username: "Admin", password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "1234567890987654321", 12), admin: true, level: 1, beli: 0, fruit: null, codes: [], x: 180, y: 220, stats: {} };
    await saveUser(key);
  } else if (users[key].admin !== true) {
    // Never silently promote an account that was already registered by someone else.
    console.warn("Account name Admin already exists; admin bootstrap skipped. Set ADMIN_PASSWORD and review players.json securely.");
  }
  if (users.admindz) { users.admindz.admin = true; await saveUser("admindz"); }
  const tanPhatKey = "(admin) tân phát";
  if (users[tanPhatKey]) { users[tanPhatKey].admin = true; await saveUser(tanPhatKey); }
})();

function issueSession(user) { const token = crypto.randomBytes(32).toString("hex"); sessions.set(token, user.username.toLowerCase()); return token; }
function auth(req, res, next) {
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const key = sessions.get(token); const user = key && users[key];
  if (!user) return res.status(401).json({ error: "Phiên đăng nhập hết hạn. Hãy đăng nhập lại." });
  req.user = user; req.userKey = key; req.token = token; next();
}
function publicUser(user) { const { password, ...safe } = user; return safe; }

app.post("/api/register", async (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");
  if (!/^[\p{L}0-9_() ]{3,24}$/u.test(username)) return res.status(400).json({ error: "Tên tài khoản phải có 3–24 ký tự; có thể dùng chữ, số, dấu ngoặc và khoảng trắng." });
  if (password.length < 4) return res.status(400).json({ error: "Mật khẩu cần ít nhất 4 ký tự." });
  const key = username.toLowerCase();
  if (key === "admin" || users[key]) return res.status(409).json({ error: "Tên tài khoản đã tồn tại hoặc được dành riêng." });
  const starterRaceRoll = Math.random() * 100;
  const rolledRace = starterRaceRoll < 6 ? "Cá" : starterRaceRoll < 26 ? "Tiên" : starterRaceRoll < 56 ? "Người" : starterRaceRoll < 78 ? "Quỷ" : "Người Máy";
  // Quỷ và Người Máy cần nhiệm vụ mở khóa nên người chơi tạm bắt đầu ở tộc Người nếu quay trúng hai tộc khóa.
  const starterRace = ["Quỷ", "Người Máy"].includes(rolledRace) ? "Người" : rolledRace;
  users[key] = { username, password: await bcrypt.hash(password, 12), admin: false, level: 1, beli: 500, fruit: null, codes: [], x: 180, y: 220, stats: {"Cận chiến":0,"Phòng thủ":0,"Kiếm":0,"Trái ác quỷ":0}, statPoints:0, race: starterRace, racePotential: rolledRace, raceUnlocks:[], fightingStyle:"Võ Combat", sword:null, abilities:{}, quests:{} };
  await saveUser(key); res.json({ ok: true, username });
});

app.post("/api/login", async (req, res) => {
  const username = String(req.body.username || "").trim(); const password = String(req.body.password || "");
  const key = username.toLowerCase(); const user = users[key];
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ error: "Sai tên tài khoản hoặc mật khẩu." });
  if (user.bannedUntil && user.bannedUntil > Date.now()) return res.status(403).json({ error: "Tài khoản đang bị cấm đến " + new Date(user.bannedUntil).toLocaleString("vi-VN") });
  const token = issueSession(user); res.json({ ok: true, token, player: publicUser(user) });
});

app.post("/api/logout", auth, (req, res) => { sessions.delete(req.token); res.json({ ok: true }); });
app.post("/api/save", auth, async (req, res) => {
  const body = req.body || {}; const user = req.user;
  user.level = Math.max(1, user.admin ? Math.floor(Number(body.level) || user.level || 1) : Math.min(100, Math.floor(Number(body.level) || user.level || 1)));
  user.beli = Math.max(0, Number(body.beli) || 0);
  const allowedFruits = ["Lửa", "Nước", "Cây", "Đất", "Nhựa", "Buddha", "Ánh Sáng", "T-Rex", "Rồng"];
  user.fruit = allowedFruits.includes(body.fruit) ? body.fruit : null;
  user.fruitInventory = Array.isArray(body.fruitInventory) ? [...new Set(body.fruitInventory.filter(x => allowedFruits.includes(x)))].slice(0, 9) : (user.fruitInventory || []);
  user.fruitMastery = Math.max(0, Math.min(100000, Math.floor(Number(body.fruitMastery ?? user.fruitMastery) || 0)));
  user.maxEnergy = Math.max(100, Math.min(1000000, Math.floor(Number(body.maxEnergy ?? user.maxEnergy) || 100)));
  const maxHP = 100 + (Number(user.stats?.["Phòng thủ"]) || 0) * 5;
  user.hp = Math.max(0, Math.min(maxHP, Number.isFinite(Number(body.hp)) ? Number(body.hp) : (Number(user.hp) || maxHP)));
  user.energy = Math.max(0, Math.min(user.maxEnergy, Number.isFinite(Number(body.energy)) ? Number(body.energy) : (Number(user.energy) || user.maxEnergy)));
  const allowedIslands = ["beginner", "treasure", "candy", "dragon", "ice", "sky", "volcano", "mystery"];
  user.island = allowedIslands.includes(body.island) ? body.island : (user.island || "beginner");
  user.hasBoat = typeof body.hasBoat === "boolean" ? body.hasBoat : !!user.hasBoat;
  if (body.characterSkin && typeof body.characterSkin === "object") {
    const allowedColors = ["#e8ad83", "#f3c7a0", "#9b6042", "#633d2d", "#302019", "#d8a52b", "#b52e35", "#e9e9ef", "#175b9a", "#a52c45", "#27885d", "#333344", "#182c4c", "#3d3d48", "#8a4b28"];
    const skin = body.characterSkin;
    user.characterSkin = { skin: allowedColors.includes(skin.skin) ? skin.skin : "#e8ad83", hair: allowedColors.includes(skin.hair) ? skin.hair : "#302019", shirt: allowedColors.includes(skin.shirt) ? skin.shirt : "#175b9a", pants: allowedColors.includes(skin.pants) ? skin.pants : "#182c4c", hairStyle: ["spiky", "long", "short"].includes(skin.hairStyle) ? skin.hairStyle : "spiky", faceStyle: ["normal", "happy", "angry"].includes(skin.faceStyle) ? skin.faceStyle : "normal" };
  }
  user.codes = Array.isArray(body.codes) ? body.codes.filter(x => typeof x === "string").slice(0, 50) : (user.codes || []);
  user.exp = Math.max(0, Math.floor(Number(body.exp) || 0));
  user.expBoostUntil = Math.max(0, Math.floor(Number(body.expBoostUntil) || Number(user.expBoostUntil) || 0));
  user.x = Number.isFinite(Number(body.x)) ? Number(body.x) : (user.x ?? 180);
  user.y = Number.isFinite(Number(body.y)) ? Number(body.y) : (user.y ?? 220);
  // Keep progression and unlocks already granted by server-side admin commands.
  const statNames = ["Cận chiến", "Phòng thủ", "Kiếm", "Trái ác quỷ"];
  if (body.stats && typeof body.stats === "object") { user.stats = {}; for (const name of statNames) user.stats[name] = Math.max(0, Math.min(100000, Math.floor(Number(body.stats[name]) || 0))); }
  else user.stats = user.stats && typeof user.stats === "object" ? user.stats : {};
  user.statPoints = Math.max(0, Math.min(1000000, Math.floor(Number(body.statPoints ?? user.statPoints) || 0)));
  if (styles.includes(body.fightingStyle)) user.fightingStyle = body.fightingStyle;
  user.raceUnlocks = Array.isArray(body.raceUnlocks) ? [...new Set(body.raceUnlocks.filter(x => ["Quỷ", "Người Máy"].includes(x)))].slice(0,2) : (user.raceUnlocks || []);
  if (["Cá", "Tiên", "Người", "Quỷ", "Người Máy", "Thần"].includes(body.race) && (body.race !== "Thần" || user.admin) && (user.admin || !["Quỷ", "Người Máy"].includes(body.race) || user.raceUnlocks.includes(body.race))) user.race = body.race;
  if (["Kiếm Bóng Tối", "Kiếm Beli", "Katana", "Kiếm Mặt Trăng"].includes(body.sword) && (body.sword !== "Kiếm Bóng Tối" || user.admin)) user.sword = body.sword;
  user.abilities = body.abilities && typeof body.abilities === "object" ? { highJump: !!body.abilities.highJump, armament: !!body.abilities.armament, teleport: Math.max(0, Math.min(1, Number(body.abilities.teleport) || 0)) } : (user.abilities || {});
  user.quests = body.quests && typeof body.quests === "object" ? body.quests : (user.quests || {});
  user.pvpEnabled = typeof body.pvpEnabled === "boolean" ? body.pvpEnabled : !!user.pvpEnabled;
  await saveUser(req.userKey); res.json({ ok: true });
});

function findOnline(name) { const wanted = name.toLowerCase(); for (const p of online.values()) if (p.username.toLowerCase() === wanted) return p; return null; }
app.post("/api/admin/command", auth, async (req, res) => {
  if (!req.user.admin) return res.status(403).json({ error: "Chỉ Admin mới dùng được lệnh này." });
  const raw = String(req.body.command || "").trim();
  const match = raw.match(/^\/e\s+(admin|lv|beli|ban|fly|kill|võ|tộc|kiếm|mua\s+kiếm|trái|roll|chữ|chỉ\s+số|thông\s+thạo)(?:\s+(.+))?$/iu);
  if (!match) return res.status(400).json({ error: "Sai cú pháp. Dùng /e admin tên, /e lv số, /e beli số, /e ban tên thời gian..." });
  const cmd = match[1].toLocaleLowerCase("vi-VN");
  const rest = (match[2] || "").trim();
  const keyOf = name => String(name || "").trim().toLocaleLowerCase("vi-VN");
  const findUser = name => users[keyOf(name)] || Object.values(users).find(u => keyOf(u.username) === keyOf(name));
  const getOnlineSocket = name => [...online.entries()].find(([, p]) => keyOf(p.username) === keyOf(name));
  const statAliases = {"máu":"Phòng thủ","hp":"Phòng thủ","sinh lực":"Phòng thủ","cận chiến":"Cận chiến","cận":"Cận chiến","canchien":"Cận chiến","phòng thủ":"Phòng thủ","phòng":"Phòng thủ","phongthu":"Phòng thủ","kiếm":"Kiếm","kiem":"Kiếm","trái ác quỷ":"Trái ác quỷ","trái":"Trái ác quỷ","traiaquy":"Trái ác quỷ"};
  if (cmd === "admin") {
    const target = findUser(rest); if (!target) return res.status(404).json({error:`Không tìm thấy tài khoản ${rest}.`});
    target.admin = true; await saveUser(keyOf(target.username)); const onlineTarget=getOnlineSocket(target.username); if(onlineTarget){onlineTarget[1].admin=true;io.to(onlineTarget[0]).emit("admin-role",{admin:true});io.emit("player-profile",onlineTarget[1]);}
    return res.json({ok:true,message:`Đã cấp quyền Admin cho ${target.username}.`});
  }
  if (cmd === "roll") {
    const fruits = ["Lửa", "Nước", "Cây", "Đất", "Nhựa", "Buddha", "Ánh Sáng", "Rồng"];
    const weights = [14.22, 16.59, 4.74, 10.90, 33.18, 4.74, 15.16, 0.47];
    let pick = Math.random() * weights.reduce((a,b)=>a+b,0), chosen = fruits[0];
    for (let i=0;i<fruits.length;i++) { pick -= weights[i]; if (pick <= 0) { chosen=fruits[i]; break; } }
    req.user.fruit = chosen;
    req.user.fruitInventory = [...new Set([...(req.user.fruitInventory||[]), chosen])];
    await saveUser(req.userKey);
    const entry=getOnlineSocket(req.user.username); if(entry) io.to(entry[0]).emit("admin-progression",{fruit:chosen,fruitInventory:req.user.fruitInventory});
    return res.json({ok:true,message:`Roll ra trái ${chosen}!`,player:publicUser(req.user)});
  }
  if (cmd === "trái") {
    const fruit = ["Lửa","Nước","Cây","Đất","Nhựa","Buddha","Ánh Sáng","T-Rex","Rồng"].find(x=>keyOf(x)===keyOf(rest));
    if(!fruit)return res.status(400).json({error:"Tên trái không hợp lệ."});
    req.user.fruit=fruit; req.user.fruitInventory=[...new Set([...(req.user.fruitInventory||[]),fruit])];
    await saveUser(req.userKey); const entry=getOnlineSocket(req.user.username);
    if(entry)io.to(entry[0]).emit("admin-progression",{fruit,fruitInventory:req.user.fruitInventory});
    return res.json({ok:true,message:`Đã nhận trái ${fruit}.`,player:publicUser(req.user)});
  }
  if (cmd === "mua kiếm") {
    const sword = swords.find(x=>keyOf(x)===keyOf(rest));
    if(!sword)return res.status(400).json({error:`Tên kiếm không hợp lệ. Chọn: ${swords.join(", ")}.`});
    req.user.sword=sword; await saveUser(req.userKey);
    const entry=getOnlineSocket(req.user.username); if(entry)io.to(entry[0]).emit("admin-progression",{sword});
    return res.json({ok:true,message:`Đã cấp kiếm ${sword}.`,player:publicUser(req.user)});
  }
  if (cmd === "chữ") {
    if(!rest)return res.status(400).json({error:"Dùng /e chữ nội dung thông báo."});
    io.emit("chat",{username:"[THÔNG BÁO ADMIN]",message:rest.slice(0,100)});
    return res.json({ok:true,message:"Đã gửi thông báo toàn máy chủ."});
  }
  if (cmd === "lv" || cmd === "beli") {
    const amount = Number(rest); if (!Number.isFinite(amount) || amount < 0) return res.status(400).json({error:"Giá trị không hợp lệ."});
    if (cmd === "lv") req.user.level = Math.max(1, req.user.admin ? Math.floor(amount) : Math.min(100, Math.floor(amount)));
    else req.user.beli = Math.floor(amount);
    await saveUser(req.userKey); return res.json({ok:true,message:`Đã đặt ${cmd.toUpperCase()} = ${Math.floor(amount)}.`,player:publicUser(req.user)});
  }
  if (cmd === "ban") {
    let targetName, duration; if (/\s+vĩnh\s+viễn$/i.test(rest)) { targetName = rest.replace(/\s+vĩnh\s+viễn$/i, "").trim(); duration = "vĩnh viễn"; } else { const bits = rest.split(/\s+/); duration = bits.pop(); targetName = bits.join(" "); }
    const target = findUser(targetName); if (!target) return res.status(404).json({error:`Không tìm thấy tài khoản ${targetName}.`});
    const dm = duration.match(/^(\d+)(m|h|d|phút|giờ|ngày)$/iu); const units = {m:60000,h:3600000,d:86400000,"phút":60000,"giờ":3600000,"ngày":86400000}; const ms = dm ? Number(dm[1]) * units[dm[2].toLocaleLowerCase("vi-VN")] : (/^(vĩnh viễn|permanent)$/i.test(duration) ? 3650*86400000 : 0);
    if (!ms) return res.status(400).json({error:"Thời gian dùng dạng 10m, 2h, 3d, 3000 giờ hoặc vĩnh viễn."});
    target.bannedUntil = Date.now()+ms; const entry=getOnlineSocket(target.username); if(entry)io.sockets.sockets.get(entry[0])?.disconnect(true);
    await saveUser(keyOf(target.username)); return res.json({ok:true,message:`Đã cấm ${target.username} trong ${duration}.`});
  }
  if (cmd === "fly" || cmd === "kill") {
    const targetName=rest; const target=findUser(targetName); if(!target)return res.status(404).json({error:`Không tìm thấy tài khoản ${targetName}.`});
    const entry=getOnlineSocket(target.username); if(!entry)return res.status(404).json({error:"Người chơi không online."});
    const [socketId,p]=entry;
    if(cmd==="fly"){p.fly=!p.fly;io.emit("admin-effect",{username:p.username,fly:p.fly});}
    else io.emit("admin-effect",{username:p.username,kill:true});
    return res.json({ok:true,message:cmd==="fly"?`Đã ${p.fly?"bật":"tắt"} bay cho ${p.username}.`:`Đã hạ ${p.username}.`});
  }
  if (cmd === "võ" || cmd === "tộc" || cmd === "kiếm") {
    const choices = cmd === "võ" ? styles : cmd === "tộc" ? races : swords;
    const value = [...choices].sort((a,b)=>b.length-a.length).find(v=>keyOf(rest)===keyOf(v)) || [...choices].sort((a,b)=>b.length-a.length).find(v=>keyOf(rest).endsWith(keyOf(v)));
    let target, granted;
    if (value && keyOf(rest) === keyOf(value)) { target=req.user; granted=value; }
    else if (value) { const targetName=rest.slice(0,rest.length-value.length).trim();target=findUser(targetName);granted=value; }
    else { target=findUser(rest);granted=cmd==="võ"?"Võ Combat":cmd==="tộc"?"Người":"Kiếm Beli"; }
    if(!target)return res.status(404).json({error:`Không tìm thấy người chơi hoặc ${cmd} không hợp lệ. Dùng /e ${cmd} tên_${cmd} hoặc /e ${cmd} tên_người ${cmd} cần cấp.`});
    if(cmd==="võ"){if(granted==="Võ Thần"&&!target.admin)return res.status(403).json({error:"Võ Thần chỉ dành cho Admin."});target.fightingStyle=granted;}
    if(cmd==="tộc"){if(granted==="Thần"&&!target.admin)return res.status(403).json({error:"Tộc Thần chỉ dành cho Admin."});target.race=granted;if(["Quỷ","Người Máy"].includes(granted))target.raceUnlocks=[...new Set([...(target.raceUnlocks||[]),granted])];}
    if(cmd==="kiếm"){if(granted==="Kiếm Bóng Tối"&&!target.admin)return res.status(403).json({error:"Kiếm Bóng Tối chỉ dành cho Admin."});target.sword=granted;}
    await saveUser(keyOf(target.username)); const targetOnline=getOnlineSocket(target.username); if(targetOnline){const onlinePlayer=targetOnline[1];onlinePlayer.sword=target.sword||null;onlinePlayer.fruit=target.fruit||null;onlinePlayer.level=target.level||1;io.emit("player-profile",onlinePlayer);} return res.json({ok:true,message:`Đã cấp ${granted} cho ${target.username}.`,player:keyOf(target.username)===req.userKey?publicUser(target):undefined});
  }
  if (cmd === "thông thạo") {
    const amount=Number(rest);
    if(!Number.isFinite(amount)||amount<0||amount>100000)return res.status(400).json({error:"Dùng /e thông thạo 100 (từ 0 đến 100000)."});
    req.user.fruitMastery=Math.floor(amount); await saveUser(req.userKey);
    const entry=getOnlineSocket(req.user.username); if(entry)io.to(entry[0]).emit("admin-progression",{fruitMastery:req.user.fruitMastery});
    return res.json({ok:true,message:`Đã đặt thông thạo trái ác quỷ = ${req.user.fruitMastery}.`,player:publicUser(req.user)});
  }
  if (cmd === "chỉ số") {
    if (/^[\\d,]+$/.test(rest)) {
      const amount=Number(rest.replace(/,/g,""));
      if(!Number.isFinite(amount)||amount<0||amount>10000000)return res.status(400).json({error:"Giá trị chỉ số phải từ 0 đến 10.000.000."});
      req.user.stats={...(req.user.stats||{}),"Cận chiến":Math.floor(amount),"Phòng thủ":Math.floor(amount),"Kiếm":Math.floor(amount),"Trái ác quỷ":Math.floor(amount)};
      await saveUser(req.userKey); const entry=getOnlineSocket(req.user.username);
      if(entry)io.to(entry[0]).emit("admin-stats",{stats:req.user.stats});
      return res.json({ok:true,message:`Đã đặt tất cả chỉ số = ${Math.floor(amount)}.`,player:publicUser(req.user)});
    }
    const bits=rest.split(/\s+/); const amount=Number(bits.pop());
    const isEnergy=bits.length>=2 && keyOf(bits.slice(-2).join(" "))==="năng lượng";
    const statToken=isEnergy?"năng lượng":bits.pop();
    if(isEnergy || ["nangluong","energy"].includes(keyOf(statToken))){
      if(isEnergy)bits.splice(-2,2);
      if(!Number.isFinite(amount)||amount<100||amount>1000000)return res.status(400).json({error:"Dùng /e chỉ số năng lượng 3000 (từ 100 đến 1000000)."});
      const targetName=bits.join(" "); const target=targetName?findUser(targetName):req.user;
      if(!target)return res.status(404).json({error:`Không tìm thấy tài khoản ${targetName}.`});
      target.maxEnergy=Math.floor(amount); await saveUser(keyOf(target.username));
      const entry=getOnlineSocket(target.username); if(entry)io.to(entry[0]).emit("admin-progression",{maxEnergy:target.maxEnergy});
      return res.json({ok:true,message:`Đã đặt năng lượng tối đa của ${target.username} = ${target.maxEnergy}.`,player:keyOf(target.username)===req.userKey?publicUser(target):undefined});
    }
    const stat=statAliases[keyOf(statToken)];
    // Short form edits the Admin's own stats: /e chỉ số máu 1.
    const targetName=bits.join(" "); const target=targetName?findUser(targetName):req.user;
    if(!target)return res.status(404).json({error:`Không tìm thấy tài khoản ${targetName}.`});
    if(!stat || !Number.isFinite(amount) || amount<0)return res.status(400).json({error:"Dùng /e chỉ số máu 1 hoặc /e chỉ số tên phòng thủ 10."});
    target.stats=target.stats||{};target.stats[stat]=Math.floor(amount);await saveUser(keyOf(target.username));
    const onlineTarget=getOnlineSocket(target.username);if(onlineTarget)io.to(onlineTarget[0]).emit("admin-stats",{stats:target.stats});
    return res.json({ok:true,message:`Đã đặt ${stat} (máu/phòng thủ) của ${target.username}: ${Math.floor(amount)}.`,player:keyOf(target.username)===req.userKey?publicUser(target):undefined});
  }
  return res.status(400).json({error:"Lệnh chưa được hỗ trợ."});
});

io.use((socket,next)=>{const token=socket.handshake.auth?.token;const key=sessions.get(token);if(!key||!users[key])return next(new Error("unauthorized"));socket.data.userKey=key;socket.data.username=users[key].username;next();});
io.on("connection", socket => {
  socket.on("join", ({ level, fruit, island }) => {
    const user=users[socket.data.userKey]; if(!user)return;
    const p={id:socket.id,username:user.username,admin:!!user.admin,level:user.level||Number(level)||1,fruit:user.fruit||fruit||null,island:user.island||island||"beginner",x:user.x||180,y:user.y||220,direction:"down",pvpEnabled:!!user.pvpEnabled,voiceEnabled:false,hp:100,sword:user.sword||null,defense:Number(user.stats?.["Phòng thủ"]||0)};
    online.set(socket.id,p); socket.emit("world",[...online.values()]); socket.broadcast.emit("player-joined",p);
  });
  socket.on("move", data=>{const p=online.get(socket.id);if(!p)return;p.x=Math.max(-1000,Math.min(1000,Number.isFinite(Number(data.x))?Number(data.x):p.x));p.y=Math.max(-1000,Math.min(1000,Number.isFinite(Number(data.y))?Number(data.y):p.y));p.island=["beginner","treasure","candy","dragon","ice","sky","volcano","mystery"].includes(data.island)?data.island:"beginner";p.direction=data.direction||"down";socket.broadcast.emit("player-moved",p)});
  socket.on("chat", data=>{const message=String(data.message||"").slice(0,100);if(message)io.emit("chat",{username:socket.data.username,message})});
  socket.on("profile", data=>{const p=online.get(socket.id);if(!p)return;p.level=users[socket.data.userKey].level||Number(data.level)||1;p.fruit=users[socket.data.userKey].fruit||data.fruit||null;p.sword=users[socket.data.userKey].sword||data.sword||null;socket.broadcast.emit("player-profile",p)});
  socket.on("health", value=>{const p=online.get(socket.id);if(!p)return;p.hp=Math.max(0,Math.min(10000,Number(value)||0));socket.broadcast.emit("player-health",{id:socket.id,hp:p.hp});});
  socket.on("pvp-toggle", async enabled=>{const user=users[socket.data.userKey];const p=online.get(socket.id);if(!user||!p)return;user.pvpEnabled=!!enabled;p.pvpEnabled=!!enabled;await saveUser(socket.data.userKey);io.emit("pvp-state",{id:socket.id,username:p.username,enabled:p.pvpEnabled});});
  socket.on("pvp-attack", data=>{const attacker=online.get(socket.id);const target=online.get(String(data?.targetId||""));if(!attacker||!target||attacker.island!==target.island||!attacker.pvpEnabled||!target.pvpEnabled)return;const dx=attacker.x-target.x,dy=attacker.y-target.y;if(Math.hypot(dx,dy)>42)return;io.to(target.id).emit("pvp-damage",{from:attacker.username,damage:Math.max(1,8-Math.floor((target.defense||0)/10))+(attacker.fruit==="Nhựa"&&target.hp<30?5:0)});});
  socket.on("voice-toggle", enabled=>{const p=online.get(socket.id);if(!p)return;p.voiceEnabled=!!enabled;io.emit("voice-state",{id:socket.id,username:p.username,enabled:p.voiceEnabled});});
  socket.on("voice-signal", data=>{const targetId=String(data?.targetId||"");if(!online.has(targetId)||!data?.signal)return;io.to(targetId).emit("voice-signal",{from:socket.id,signal:data.signal});});
  socket.on("disconnect",()=>{const p=online.get(socket.id);if(p){if(p.voiceEnabled)io.emit("voice-state",{id:socket.id,username:p.username,enabled:false});online.delete(socket.id);io.emit("player-left",socket.id)}});
});
bootstrapReady.then(() => server.listen(PORT,()=>console.log(`Fruit Adventure Online: http://localhost:${PORT}`))).catch(error => { console.error("Database startup failed:", error); process.exit(1); });
