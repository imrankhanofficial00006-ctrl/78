// cr: Abdul MD
// rpg/woodcut — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/woodcut.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "woodcut",
  "command": [
    "woodcut",
    "chop",
    "kayu"
  ],
  "category": "rpg",
  "desc": "Menebang pohon ke liye mendapatkan kayu",
  "usage": ".woodcut",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/woodcut", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/woodcut.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "woodcut",
    alias: ["chop", "nebang", "kayu"],
    category: "rpg",
    description: "Menebang pohon ke liye mendapatkan kayu",
    usage: ".woodcut",
    example: ".woodcut",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const staminaCost = 15;
    user.rpg.stamina = user.rpg.stamina || 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Tangan aap udah lecet kak megang kapak terus! 🥵🪓\n\nNebang butuh *${staminaCost} Stamina*, aap sirf punya *${user.rpg.stamina}*. Istirahat kek! 🛌💤`);
    }
  
    user.rpg.stamina -= staminaCost;
  
    await m.react("🪓");
    await m.reply("Ctak! Ctak! Tumbangg! 🪓🌳\nMenebang pohon besar dengan sekuat tenaga...");
    await new Promise((r) => setTimeout(r, 3000));
  
    const drops = [
      { item: "wood", chance: 70, name: "🪵 Kayu", min: 2, max: 5 },
      { item: "stick", chance: 50, name: "🥢 Ranting", min: 1, max: 3 },
      { item: "apple", chance: 20, name: "🍎 Apel", min: 1, max: 2 },
      { item: "rubber", chance: 10, name: "⚫ Karet", min: 1, max: 1 },
    ];
  
    let results = [];
    for (const drop of drops) {
      if (Math.random() * 100 <= drop.chance) {
        const qty = Math.floor(Math.random() * (drop.max - drop.min + 1)) + drop.min;
        user.inventory[drop.item] = (user.inventory[drop.item] || 0) + qty;
        results.push({ name: drop.name, qty });
      }
    }
  
    if (results.length === 0) {
      user.inventory["wood"] = (user.inventory["wood"] || 0) + 1;
      results.push({ name: "🪵 Kayu", qty: 1 });
    }
  
    const expGain = Math.floor(Math.random() * 200) + 50;
    const levelResult = await addExpWithLevelCheck(sock, m, db, user, expGain);
  
    db.save();
  
    await m.react("✅");
  
    let txt = `POHONNYA TUMBANG! 🪓✨\n\n`;
    txt += `Aap mungutin barang-barang ye:\n`;
    for (const r of results) {
      txt += `• ${r.name}: *+${r.qty}*\n`;
    }
    txt += `\n📈 EXP: *+${expGain}*\n`;
    txt += `⚡ Stamina: *-${staminaCost}*\n\n`;
    txt += `Awas encok kak, agar capek istirahat (\`.heal\`) ya! 🥵🍃`;
  
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
