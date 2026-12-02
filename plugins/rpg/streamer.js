// cr: Abdul MD
// rpg/streamer — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/streamer.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "streamer",
  "command": [
    "streamer",
    "live",
    "vtuber"
  ],
  "category": "rpg",
  "desc": "Live streaming game dapet donasi besar tapi resiko dibanned platform!",
  "usage": ".streamer",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 180,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/streamer", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/streamer.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "streamer",
    alias: ["live", "vtuber"],
    category: "rpg",
    description: "Live streaming game dapet donasi besar tapi resiko dibanned platform!",
    usage: ".streamer",
    example: ".streamer",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 180,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, plugin }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    
    const staminaCost = 20;
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Mata sepet kebanyakan natap layar! 😵\n\nStreaming butuh *${staminaCost} Stamina*, sisa stamina aap *${user.rpg.stamina}*. Tidur dulu woi! 🛏️`);
    }
  
    user.rpg.stamina -= staminaCost;
    await m.react("🎥");
    await m.reply(`Halo guys, welcome back to my live stream! 🎮\nMari hum unjuk skill main game cacing... 😎`);
    await new Promise(r => setTimeout(r, 3500));
  
    const gacha = Math.random();
  
    if (gacha < 0.15) {
      const extraCooldown = 300;
      db.db.data.users[m.sender.split("@")[0]].lastStreamer = Date.now() + (extraCooldown * 1000);
      
      await m.react("🚫");
      return m.reply(`AKUN STREAMING Aap DI-BANNED! 🚫😱\n\nAda viewers iseng jo ngereport akun aap gara-gara afk terlalu purana!\nKamu nahi dapet donasi apa-apa aur **terkena penalti larangan streaming selama 5 minute ekstra**!\n\n⚡ Stamina tetap berkurang: -${staminaCost}\n\nSabar ya bang, koshish karein ajuin banding... 😔`);
    }
  
    const earning = Math.floor(Math.random() * 30000) + 10000;
    let saweranPaus = 0;
  
    if (gacha > 0.85) {
      saweranPaus = Math.floor(Math.random() * 100000) + 50000;
    }
  
    const totalEarning = earning + saweranPaus;
    user.koin = (user.koin || 0) + totalEarning;
    const expGain = Math.floor(totalEarning / 30);
    await addExpWithLevelCheck(sock, m, db, user, expGain);
  
    await m.react("✅");
    let txt = `LIVE STREAMING Khatam! 🎥✨\n\n💵 Pendapatan Iklan: *+Rp ${earning.toLocaleString("id-ID")}*\n`;
    if (saweranPaus > 0) txt += `🐳 SAWERAN SULTAN: *+Rp ${saweranPaus.toLocaleString("id-ID")}*\nWah, maujood hai penonton sultan nyawer paus! 🐋🔥\n`;
    txt += `📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nMakasih jo udah nyawer! Lopyu pull! 💖`;
    
    m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
