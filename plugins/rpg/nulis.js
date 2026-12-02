// cr: Abdul MD
// rpg/nulis — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/nulis.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "nulis",
  "command": [
    "nulis",
    "author",
    "wattpad"
  ],
  "category": "rpg",
  "desc": "Nulis cerpen ya artikel ke liye dapet royalti",
  "usage": ".nulis",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 120,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/nulis", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nulis.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "nulis",
    alias: ["author", "wattpad"],
    category: "rpg",
    description: "Nulis cerpen ya artikel ke liye dapet royalti",
    usage: ".nulis",
    example: ".nulis",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 120,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    
    const staminaCost = 10;
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Ide buntu, writer block menyerang! 😵‍💫\n\nNulis butuh *${staminaCost} Stamina*, sisa stamina aap *${user.rpg.stamina}*. Talash karein inspirasi dulu! 💡`);
    }
  
    user.rpg.stamina -= staminaCost;
    await m.react("📝");
    await m.reply(`Merangkai kata demi kata bhara hua makna... ✍️\nSemoga maujood hai penerbit jo ngelirik! 📚`);
    await new Promise(r => setTimeout(r, 3000));
  
    const gacha = Math.random();
  
    if (gacha < 0.15) {
      await m.react("🚮");
      return m.reply(`NASKAH DITOLAK PENERBIT! 🚮🥺\n\nAlasannya: "Ceritanya terlalu klise aur pasaran."\n💵 Royalti: 0\n⚡ Stamina: -${staminaCost}\n\nJangan menyerah, kal nulis dobara! 💪`);
    } else if (gacha > 0.9) {
      const viralRoyalti = Math.floor(Math.random() * 60000) + 30000;
      user.koin = (user.koin || 0) + viralRoyalti;
      const expGain = Math.floor(viralRoyalti / 20);
      await addExpWithLevelCheck(sock, m, db, user, expGain);
      
      await m.react("🌟");
      return m.reply(`CERITAMU VIRAL Aur JADI BEST SELLER! 🌟📘\n\nBanyak jo nangis bombay baca karya aap, royalti ngalir deres!\n💵 Royalti: *+Rp ${viralRoyalti.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nOtw dilirik sutradara banayein difilmin! 🎬`);
    }
  
    const earning = Math.floor(Math.random() * 15000) + 5000;
    user.koin = (user.koin || 0) + earning;
    const expGain = Math.floor(earning / 20);
    await addExpWithLevelCheck(sock, m, db, user, expGain);
  
    await m.react("✅");
    m.reply(`ROYALTI Nateeja NULIS CAIR! 📝✨\n\n💵 Pendapatan: *+Rp ${earning.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nSemangat berkarya para pujangga! 🎓`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
