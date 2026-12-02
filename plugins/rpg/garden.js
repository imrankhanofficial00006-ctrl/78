// cr: Abdul MD
// rpg/garden — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/garden.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "garden",
  "command": [
    "garden",
    "kebun"
  ],
  "category": "rpg",
  "desc": "Berkebun aur panen tanaman",
  "usage": ".garden <plant/harvest/status>",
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
module.exports = __hm.plugin("rpg/garden", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/garden.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "garden",
    alias: ["kebun", "farm", "tanam"],
    category: "rpg",
    description: "Berkebun aur panen tanaman",
    usage: ".garden <plant/harvest/status>",
    example: ".garden plant carrot",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const CROPS = {
    carrot: { name: "🥕 Wortel", growTime: 300000, exp: 50, sellPrice: 30, seedPrice: 10 },
    tomato: { name: "🍅 Tomat", growTime: 600000, exp: 80, sellPrice: 50, seedPrice: 20 },
    corn: { name: "🌽 Jagung", growTime: 900000, exp: 120, sellPrice: 80, seedPrice: 35 },
    potato: { name: "🥔 Kentang", growTime: 1200000, exp: 150, sellPrice: 100, seedPrice: 45 },
    strawberry: { name: "🍓 Stroberi", growTime: 1800000, exp: 200, sellPrice: 150, seedPrice: 60 },
    watermelon: { name: "🍉 Semangka", growTime: 3600000, exp: 350, sellPrice: 300, seedPrice: 100 },
    pumpkin: { name: "🎃 Labu", growTime: 7200000, exp: 500, sellPrice: 500, seedPrice: 150 },
    herb: { name: "🌿 Herba", growTime: 1500000, exp: 180, sellPrice: 120, seedPrice: 50 },
  };
  
  function formatTime(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
    if (!user.rpg.garden) user.rpg.garden = { plots: [], maxPlots: 3 };
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const cropName = args[1]?.toLowerCase();
  
    if (!action || !["plant", "harvest", "status", "buy"].includes(action)) {
      let txt = `Halo Juragan Kebun! 👨‍🌾🌻\n`;
      txt += `Pusat maloomat kebun pribadimu nih.\n\n`;
      
      txt += `*Menu Kebun:*\n`;
      txt += `• \`${m.prefix}garden status\` - Check karein kondisi kebun\n`;
      txt += `• \`${m.prefix}garden khareedein <tanaman> <jumlah>\` - Khareedein bibit\n`;
      txt += `• \`${m.prefix}garden plant <tanaman>\` - Tanam bibit di tanah khali\n`;
      txt += `• \`${m.prefix}garden harvest\` - Panen sab jo udah matang\n\n`;
  
      txt += `*List Bibit Tersedia:*\n`;
      for (const [key, crop] of Object.entries(CROPS)) {
        txt += `\n*${crop.name}*\n`;
        txt += `⏳ Waqt Tumbuh: ${formatTime(crop.growTime)}\n`;
        txt += `💰 Qeemat Bechein: Rp ${crop.sellPrice} | 🌱 Qeemat Bibit: Rp ${crop.seedPrice}\n`;
        txt += `👉 Khareedein: \`.garden khareedein ${key}\`\n`;
      }
      return m.reply(txt);
    }
  
    if (action === "status") {
      const garden = user.rpg.garden;
      let txt = `Check karein Lahan Kebun... 🚜🌱\n\n`;
      txt += `*Kapasitas Tanah:* ${garden.plots.length} dari ${garden.maxPlots} terisi.\n\n`;
  
      if (garden.plots.length === 0) {
        txt += `Waduh, kebun aap abhi bhi gersang kak! 🏜️\nBuruan khareedein bibit terus \`${m.prefix}garden plant <naam>\` biar hijau dobara!`;
      } else {
        txt += `*List Lahan:*\n`;
        for (let i = 0; i < garden.plots.length; i++) {
          const plot = garden.plots[i];
          const crop = CROPS[plot.crop];
          const elapsed = Date.now() - plot.plantedAt;
          const remaining = Math.max(0, crop.growTime - elapsed);
          const ready = remaining <= 0;
  
          txt += `\n📍 Plot ${i + 1}: *${crop.name}*\n`;
          txt += `└ Status: ${ready ? "✨ SIAP PANEN! ✨" : `Tumbuh dalam ⏳ ${formatTime(remaining)}`}\n`;
        }
      }
      return m.reply(txt);
    }
  
    if (action === "buy") {
      if (!cropName) {
        return m.reply(`Hayo, chahte hain khareedein bibit apaan? Namanya abhi nahi ditulis kak! 😂\nMisaal: \`${m.prefix}garden khareedein carrot 5\``);
      }
  
      const crop = CROPS[cropName];
      if (!crop) {
        return m.reply(`Bibit wo nggak dijual di toko tani hum kak! ❌\nCek listnya dobara pake \`${m.prefix}garden\``);
      }
  
      const qty = Math.max(1, parseInt(args[2]) || 1);
      const totalCost = crop.seedPrice * qty;
  
      if ((user.koin || 0) < totalCost) {
        return m.reply(`Eits, paise aap kurang kak! 😭\nTotal belanjanya Rp ${totalCost.toLocaleString()}, tapi koin aap sisa Rp ${(user.koin || 0).toLocaleString()}.`);
      }
  
      user.koin -= totalCost;
      const seedKey = `${cropName}seed`;
      user.inventory[seedKey] = (user.inventory[seedKey] || 0) + qty;
      db.save();
  
      return m.reply(`Makasih udah belanja di Toko Tani! 🛒🌱\n\nKamu khareedein *${qty}x Bibit ${crop.name}*\nTotal Bayar: *Rp ${totalCost.toLocaleString()}*\n\nJangan lupa ditanam ya pake \`${m.prefix}garden plant ${cropName}\`!`);
    }
  
    if (action === "plant") {
      if (!cropName) {
        return m.reply(`Tanah udah siap, tapi bibit apa jo chahte hain ditanam nih? 🌱\nMisaal: \`${m.prefix}garden plant carrot\``);
      }
  
      const crop = CROPS[cropName];
      if (!crop) {
        return m.reply(`Tanaman wo nggak maujood hai di buku panduan tani kak! ❌`);
      }
  
      if (user.rpg.garden.plots.length >= user.rpg.garden.maxPlots) {
        return m.reply(`Waduh, lahannya udah bhara hua sab! 🚜💨\nKamu zaroori hai panen dulu ya *upgrade* kebunmu!`);
      }
  
      const seedKey = `${cropName}seed`;
      if ((user.inventory[seedKey] || 0) < 1) {
        return m.reply(`Aap nggak punya bibit *${crop.name}* nih kak! 😭\nBeli dulu gih di \`${m.prefix}garden khareedein ${cropName}\``);
      }
  
      user.inventory[seedKey]--;
      if (user.inventory[seedKey] <= 0) delete user.inventory[seedKey];
  
      user.rpg.garden.plots.push({
        crop: cropName,
        plantedAt: Date.now(),
      });
      db.save();
  
      return m.reply(`Sipp! Bibit *${crop.name}* udah ditanam di tanah! 🌱💦\nJangan lupa disiram (eh, automatic sih), tinggal intezar karein *${formatTime(crop.growTime)}* banayein panen ya!`);
    }
  
    if (action === "harvest") {
      const garden = user.rpg.garden;
      const readyPlots = garden.plots.filter((p) => {
        const crop = CROPS[p.crop];
        return Date.now() - p.plantedAt >= crop.growTime;
      });
  
      if (readyPlots.length === 0) {
        return m.reply(`Hadeh, abhi nahi maujood hai jo mateng kak! Sabar dikit napa 😂\nCek waktunya pake \`${m.prefix}garden status\``);
      }
  
      let totalExp = 0;
      let harvestedItems = [];
  
      for (const plot of readyPlots) {
        const crop = CROPS[plot.crop];
        const qty = Math.floor(Math.random() * 3) + 2;
        user.inventory[plot.crop] = (user.inventory[plot.crop] || 0) + qty;
        totalExp += crop.exp;
        harvestedItems.push(`• ${crop.name} x${qty}`);
      }
  
      garden.plots = garden.plots.filter((p) => {
        const crop = CROPS[p.crop];
        return Date.now() - p.plantedAt < crop.growTime;
      });
  
      await addExpWithLevelCheck(sock, m, db, user, totalExp);
      db.save();
  
      await m.react("✅");
      return m.reply(
        `HOREE! PANEN TIBA! 🚜🌾✨\n\n` +
          `Nateeja kerja kerasmu terbayarkan. Ye jo aap dapet:\n` +
          harvestedItems.join("\n") +
          `\n\n` +
          `📈 Bonus EXP Tani: *+${totalExp}*\n\n` +
          `Buruan tanam dobara biar makin tajir! 💸`
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
