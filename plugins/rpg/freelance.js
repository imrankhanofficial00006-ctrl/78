// cr: Abdul MD
// rpg/freelance — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/freelance.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "freelance",
  "command": [
    "freelance",
    "desain",
    "koding"
  ],
  "category": "rpg",
  "desc": "Mengerjakan project online klien bule",
  "usage": ".freelance",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 200,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/freelance", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/freelance.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "freelance",
    alias: ["desain", "koding"],
    category: "rpg",
    description: "Mengerjakan project online klien bule",
    usage: ".freelance",
    example: ".freelance",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 200,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    
    const staminaCost = 25;
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Otak ngebul mikirin error! 🤯\n\nFreelance butuh *${staminaCost} Stamina*, sisa stamina aap *${user.rpg.stamina}*. Refreshing dulu woi! 🌿`);
    }
  
    user.rpg.stamina -= staminaCost;
    await m.react("💻");
    await m.reply(`Ngetik kode / nggambar di laptop... ⌨️\nSemoga klien nggak minta revisi! 🙏`);
    await new Promise(r => setTimeout(r, 4000));
  
    const gacha = Math.random();
  
    if (gacha < 0.2) {
      await m.react("📉");
      return m.reply(`KLIEN KABUR GAK Chahte hain BAYAR! 📉😡\n\nUdah dikerjain begadang 3 din 3 malem, eh malah di-ghosting!\n💵 Bayaran: 0\n⚡ Stamina melayang: -${staminaCost}\n\nApes banget, lain kali zaroori hai pake DP! 😭`);
    } else if (gacha > 0.85) {
      const dollarRate = 16000;
      const payment = Math.floor(Math.random() * 10) + 5;
      const totalRupiah = payment * dollarRate;
      
      user.koin = (user.koin || 0) + totalRupiah;
      const expGain = Math.floor(totalRupiah / 30);
      await addExpWithLevelCheck(sock, m, db, user, expGain);
      
      await m.react("💸");
      return m.reply(`DIBAYAR PAKE DOLLAR OLEH BULE! 💸✨\n\nKlien luar negeri puas banget aur ngasih $${payment}!\n💵 Bayaran: *+Rp ${totalRupiah.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nUang jajan sultan menanti! 🤑`);
    }
  
    const earning = Math.floor(Math.random() * 40000) + 15000;
    user.koin = (user.koin || 0) + earning;
    const expGain = Math.floor(earning / 20);
    await addExpWithLevelCheck(sock, m, db, user, expGain);
  
    await m.react("✅");
    m.reply(`PROJECT Khatam Aur ACC! 💻✨\n\n💵 Bayaran Lokal: *+Rp ${earning.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nLumayan banayein khareedein kopi kapal api! ☕`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
