// cr: Abdul MD
// info/whatrolethis — satu file: metadata + kode feature (gabungan se engine3/plugins/info/whatrolethis.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "whatrolethis",
  "command": [
    "whatrolethis",
    "whatrole",
    "cekrole",
    "cekakses"
  ],
  "category": "info",
  "desc": "check karein persyaratan akses banyak Feature sekaligus",
  "usage": ".whatrolethis <nama_fitur1> <nama_fitur2> ...",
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
module.exports = __hm.plugin("info/whatrolethis", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/whatrolethis.js'
  const __hmExports = {};
  const { getPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "whatrolethis",
    alias: ["whatrole", "cekrole", "cekakses"],
    category: "info",
    description: "Check karein persyaratan akses banyak feature sekaligus",
    usage: ".whatrolethis <nama_fitur1> <nama_fitur2> ...",
    example: ".whatrolethis hd jpm",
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
        `🔍 *PENGECEKAN AKSES Feature*\n\n` +
        `Sistem ke liye mengetahui detail maloomat persyaratan akses sebuah feature ya beberapa feature sekaligus.\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}whatrolethis <nama_fitur1> <nama_fitur2> ...*\n\n` +
        `*CONTOH PENGGUNAAN:*\n` +
        `- *${m.prefix}whatrolethis hd jpm warn*\n\n` +
        `*PENJELASAN:*\n` +
        `Daalein command beserta satu ya banyak naam feature jo chahte hain aap check karein. Pisahkan ke sath spasi.`
      );
    }
  
    await m.react("🕕");
    
    const db = getDatabase();
    const overrides = db.setting("capprem") || {};
    
    let responseText = `🔍 *DETAIL AKSES Feature*\n\n`;
    
    for (const cmd of m.args) {
      const targetCommand = cmd.toLowerCase();
      const plugin = getPlugin(targetCommand);
      
      if (!plugin) {
        responseText += `❌ *${targetCommand}* : Nahi mila!\n\n`;
        continue;
      }
      
      const isPremium = overrides[plugin.config.name] !== undefined 
        ? overrides[plugin.config.name] 
        : plugin.config.isPremium;
      
      let roles = [];
      
      if (plugin.config.isOwner) roles.push("Owner Only 👑");
      if (plugin.config.isAdmin) roles.push("Admin Grup 👮");
      if (plugin.config.isBotAdmin) roles.push("Bot Admin 🤖");
      if (plugin.config.isGroup) roles.push("Grup Only 👥");
      if (plugin.config.isPrivate) roles.push("Private Chat 📱");
      if (isPremium) roles.push("Premium 💎");
      
      if (roles.length === 0) {
        roles.push("Free / Semua Orang 🆓");
      }
      
      let listRoles = roles.map(r => `  - ${r}`).join("\n");
      responseText += `✅ *${plugin.config.name}*\n${listRoles}\n\n`;
    }
  
    await m.react("✅");
    return m.reply(responseText.trim());
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
