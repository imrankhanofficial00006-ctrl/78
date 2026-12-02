// cr: Abdul MD
// info/howmuchenergy — satu file: metadata + kode feature (gabungan se engine3/plugins/info/howmuchenergy.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "howmuchenergy",
  "command": [
    "howmuchenergy"
  ],
  "category": "info",
  "desc": "Mengecek penggunaan energi banyak Feature sekaligus",
  "usage": ".howmuchenergy <nama_fitur1> <nama_fitur2> ...",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/howmuchenergy", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/howmuchenergy.js'
  const __hmExports = {};
  const { getPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "howmuchenergy",
    alias: ["cekenergi"],
    category: "info",
    description: "Mengecek penggunaan taqat banyak feature sekaligus",
    usage: ".howmuchenergy <nama_fitur1> <nama_fitur2> ...",
    example: ".howmuchenergy hd jpm",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    if (m.args.length === 0) {
      return m.reply(
        `🔍 *PENGECEKAN Taqat Feature*\n\n` +
        `Sistem ke liye mengetahui berapa besar potongan taqat jo dibutuhkan ke liye menggunakan satu ya banyak feature sekaligus.\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}howmuchenergy <nama_fitur1> <nama_fitur2> ...*\n\n` +
        `*CONTOH PENGGUNAAN:*\n` +
        `- *${m.prefix}howmuchenergy hd jpm*\n\n` +
        `*PENJELASAN:*\n` +
        `Daalein command beserta satu ya banyak naam feature jo chahte hain aap check karein. Pisahkan ke sath spasi.`
      );
    }
  
    await m.react("🕕");
    
    const db = getDatabase();
    const overrides = db.setting("capenergi") || {};
    
    let responseText = `🔋 *DETAIL Taqat Feature*\n\n`;
    
    for (const cmd of m.args) {
      const targetCommand = cmd.toLowerCase();
      const plugin = getPlugin(targetCommand);
      
      if (!plugin) {
        responseText += `❌ *${targetCommand}* : Nahi mila!\n\n`;
        continue;
      }
      
      const energiCost = overrides[plugin.config.name] !== undefined 
        ? overrides[plugin.config.name] 
        : (plugin.config.energi || 0);
        
      responseText += `✅ *${plugin.config.name}* : ${energiCost} Taqat\n`;
    }
  
    await m.react("✅");
    return m.reply(responseText.trim());
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
