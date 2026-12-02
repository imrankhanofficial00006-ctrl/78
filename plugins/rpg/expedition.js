// cr: Abdul MD
// rpg/expedition — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/expedition.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "expedition",
  "command": [
    "expedition",
    "ekspedisi",
    "exp"
  ],
  "category": "rpg",
  "desc": "bhejein ekspedisi automatic ke liye item",
  "usage": ".expedition <start/claim/status>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/expedition", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/expedition.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "expedition",
    alias: ["ekspedisi", "exp", "explore"],
    category: "rpg",
    description: "Bhejein ekspedisi automatic ke liye item",
    usage: ".expedition <start/claim/status>",
    example: ".expedition start forest",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const EXPEDITIONS = {
    forest: { name: "🌲 Hutan Laba-laba", duration: 1800000, rewards: ["wood", "herb", "mushroom"], exp: 100, minLevel: 1 },
    cave: { name: "🏔️ Gua Kelelawar", duration: 3600000, rewards: ["iron", "gold", "gem"], exp: 200, minLevel: 5 },
    volcano: { name: "🌋 Gunung Naga", duration: 7200000, rewards: ["lava", "dragonscale", "titancore"], exp: 400, minLevel: 15 },
    ocean: { name: "🌊 Samudra Kraken", duration: 5400000, rewards: ["fish", "pearl", "seagem"], exp: 300, minLevel: 10 },
    ruins: { name: "🏛️ Reruntuhan Kuno", duration: 10800000, rewards: ["ancientcoin", "relic", "mysterybox"], exp: 600, minLevel: 20 },
  };
  
  function formatTime(ms) {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
    if (!user.rpg.expeditions) user.rpg.expeditions = [];
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const expType = args[1]?.toLowerCase();
  
    const maxExpeditions = Math.min(5, 1 + Math.floor((user.level || 1) / 10));
  
    if (!action || !["start", "claim", "status", "list"].includes(action)) {
      let txt = `🗺️ *MARKAS EKSPEDISI* 🗺️\n\n`;
      txt += `Bhejein rombongan ekspedisi banayein nyari barang-barang langka selagi aap istirahat kak!\n\n`;
      txt += `*List Command:*\n`;
      txt += `📜 \`${m.prefix}expedition list\` (Check karein Area)\n`;
      txt += `🚀 \`${m.prefix}expedition start <area>\` (Shuru karein Ekspedisi)\n`;
      txt += `⏳ \`${m.prefix}expedition status\` (Check karein Timer)\n`;
      txt += `💰 \`${m.prefix}expedition claim\` (Tarik Nateeja)\n\n`;
      txt += `📊 Kapasitas Ekspedisi Aap: *${user.rpg.expeditions.length}/${maxExpeditions} Rombongan*`;
      return m.reply(txt);
    }
  
    if (action === "list") {
      let txt = `📜 *PETA EKSPLORASI DUNIA* 📜\n\n`;
  
      for (const [key, exp] of Object.entries(EXPEDITIONS)) {
        const canGo = (user.level || 1) >= exp.minLevel;
        txt += `📍 ${exp.name} ${canGo ? "🔓" : "🔒"}\n`;
        txt += `   ├ ⏳ Waqt: ${formatTime(exp.duration)}\n`;
        txt += `   ├ 🎁 Potensi Loot: ${exp.rewards.join(", ")}\n`;
        txt += `   ├ 📈 EXP: ${exp.exp} (Min Lv. ${exp.minLevel})\n`;
        txt += `   └ 🚀 Kode Area: \`${key}\`\n\n`;
      }
      return m.reply(txt);
    }
  
    if (action === "start") {
      if (user.rpg.expeditions.length >= maxExpeditions) {
        return m.reply(`Duh kak, kapasitas ekspedisi aap udah full! (${user.rpg.expeditions.length}/${maxExpeditions})\nTunggu rombongan jo lain balik dulu ya!`);
      }
  
      if (!expType) {
        return m.reply(`Chunein area tujuan ekspedisinya kak!\nMisaal: \`${m.prefix}expedition start forest\``);
      }
  
      const exp = EXPEDITIONS[expType];
      if (!exp) {
        return m.reply(`Maaf kak, area *${expType}* nggak maujood hai di peta!`);
      }
  
      if ((user.level || 1) < exp.minLevel) {
        return m.reply(`Aduh kak, level aap abhi bhi kurang nih. Butuh *Level ${exp.minLevel}* banayein ekspedisi ke sana!`);
      }
  
      user.rpg.expeditions.push({
        type: expType,
        startedAt: Date.now(),
        duration: exp.duration,
      });
      db.save();
  
      let txt = `🚀 *EKSPEDISI DIBERANGKATKAN!* 🚀\n\n`;
      txt += `Rombongan ekspedisi aap ho chuka berangkat menuju tujuan!\n`;
      txt += `📍 Tujuan: *${exp.name}*\n`;
      txt += `⏱️ Estimasi Waqt: *${formatTime(exp.duration)}*\n\n`;
      txt += `> Meherbani kar ke santai dulu kak, baad mein ambil hasilnya istemal karein command \`${m.prefix}expedition claim\`!`;
  
      return m.reply(txt);
    }
  
    if (action === "status") {
      if (user.rpg.expeditions.length === 0) {
        return m.reply(`Abhi nahi maujood hai ekspedisi jo jalan nih kak. Bhejein abhi yuk! 🏕️`);
      }
  
      let txt = `⏳ *RADAR EKSPEDISI* ⏳\n\n`;
  
      for (let i = 0; i < user.rpg.expeditions.length; i++) {
        const exp = user.rpg.expeditions[i];
        const expInfo = EXPEDITIONS[exp.type];
        const elapsed = Date.now() - exp.startedAt;
        const remaining = Math.max(0, exp.duration - elapsed);
        const done = remaining <= 0;
  
        txt += `🗺️ *Rombongan ${i + 1}* -> ${expInfo.name}\n`;
        txt += `   └ Status: ${done ? "✅ SELESAI! (Siap Claim)" : `🕒 Sisa ${formatTime(remaining)}`}\n\n`;
      }
      return m.reply(txt);
    }
  
    if (action === "claim") {
      const completedExps = user.rpg.expeditions.filter((e) => {
        return Date.now() - e.startedAt >= e.duration;
      });
  
      if (completedExps.length === 0) {
        return m.reply(`Abhi nahi maujood hai ekspedisi jo khatam kak! Check karein dulu istemal karein \`${m.prefix}expedition status\` ya!`);
      }
  
      let totalExp = 0;
      let allRewards = [];
  
      for (const exp of completedExps) {
        const expInfo = EXPEDITIONS[exp.type];
        totalExp += expInfo.exp;
  
        for (const rewardItem of expInfo.rewards) {
          if (Math.random() > 0.4) {
            const qty = Math.floor(Math.random() * 5) + 1;
            user.inventory[rewardItem] = (user.inventory[rewardItem] || 0) + qty;
            allRewards.push(`${rewardItem} x${qty}`);
          }
        }
      }
  
      user.rpg.expeditions = user.rpg.expeditions.filter((e) => {
        return Date.now() - e.startedAt < e.duration;
      });
  
      await addExpWithLevelCheck(sock, m, db, user, totalExp);
      db.save();
  
      await m.react("✅");
  
      let txt = `🎉 *EKSPEDISI Khatam!* 🎉\n\n`;
      txt += `Rombongan wapis aur membawa nateeja se *${completedExps.length} ekspedisi*!\n\n`;
      txt += `*🎁 Nateeja Talash:*\n`;
      txt += `✨ EXP: *+${totalExp}*\n`;
      if (allRewards.length > 0) {
        txt += `📦 Items:\n`;
        for (const r of allRewards) {
          txt += `  • ${r}\n`;
        }
      } else {
        txt += `📦 Items: *Aduh sayang sekali, kali ye nggak dapet apa-apa...* 😭\n`;
      }
  
      return m.reply(txt);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
