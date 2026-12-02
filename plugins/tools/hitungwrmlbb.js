// cr: Abdul MD
// tools/hitungwrmlbb — satu file: metadata + kode feature (gabungan se engine3/plugins/tools/hitungwrmlbb.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "hitungwrmlbb",
  "command": [
    "hitungwrmlbb",
    "wrml",
    "wrmlbb",
    "winrate"
  ],
  "category": "tools",
  "desc": "Hitung kebutuhan win tanpa lose ke liye mencapai target win rate di Mobile Legends.",
  "usage": ".hitungwrmlbb <total_match> <wr_sekarang> <wr_target>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/hitungwrmlbb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hitungwrmlbb.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "hitungwrmlbb",
    alias: ["wrml", "wrmlbb", "winrate"],
    category: "tools",
    description: "Hitung kebutuhan win baghair lose ke liye mencapai target win rate di Mobile Legends.",
    usage: ".hitungwrmlbb <total_match> <wr_sekarang> <wr_target>",
    example: ".hitungwrmlbb 4242 22 88",
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, args }) {
    if (args.length < 3) {
      return m.reply(
        `Halo *${m.pushName}* 👋\n\n` +
        `Ke liye menghitung target Win Rate MLBB aap, istemal karein format:\n` +
        `- \`${m.prefix}hitungwrmlbb <total_match> <wr_sekarang> <wr_target>\`\n\n` +
        `Misaal:\n- \`${m.prefix}hitungwrmlbb 4242 22 88\``
      );
    }
  
    const [totalMatch, wrNow, wrTarget] = args;
  
    if (isNaN(totalMatch) || isNaN(wrNow) || isNaN(wrTarget)) {
      return m.reply("❌ Angka tidak valid. Pastikan semua yang dimasukkan adalah angka (tanpa %).\n\nContoh: `.hitungwrmlbb 4242 22 88`");
    }
  
    m.react("🕕");
  
    try {
      const apiUrl = `https://api.nexray.eu.cc/tools/winrate-mlbb?total_match=${totalMatch}&wr_now=${wrNow}&wr_target=${wrTarget}`;
      const res = await axios.get(apiUrl);
      const data = res.data;
  
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply("⚠️ Nakaam menghitung Win Rate. Pastikan angkanya dakhil hon akal ya koshish karein dobara baad mein.");
      }
  
      let info = `🎮 *KALKULATOR WINRATE MLBB* 🎮\n\n`;
      info += `📊 Total Match: *${totalMatch}*\n`;
      info += `📉 WR Abhi: *${wrNow}%*\n`;
      info += `📈 WR Target: *${wrTarget}%*\n\n`;
      info += `💡 *Nateeja Analisa:*\n${data.result}`;
  
      await m.reply(info);
      m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[WR MLBB Error]", error);
      await m.react("❌");
      m.reply("😔 Koi error aa gaya hai sistem waqt menghitung Win Rate. Meherbani kar ke koshish karein dobara baad mein.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
