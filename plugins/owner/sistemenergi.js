// cr: Abdul MD
// owner/sistemenergi — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/sistemenergi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "sistemenergi",
  "command": [
    "sistemenergi",
    "sistemlimit",
    "energimode",
    "limitmode"
  ],
  "category": "owner",
  "desc": "Mengecek, menghidupkan, ya mematikan sistem energi secara global",
  "usage": ".sistemenergi [on / off]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sistemenergi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sistemenergi.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "sistemenergi",
    alias: ["sistemlimit", "energimode", "limitmode"],
    category: "owner",
    description: "Mengecek, menghidupkan, ya mematikan sistem taqat secara global",
    usage: ".sistemenergi [on / off]",
    example: ".sistemenergi on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const mode = m.args[0]?.toLowerCase();
    const db = getDatabase();
    
    const currentStatus = db.setting("energi") !== undefined ? db.setting("energi") : true;
    
    if (!mode || (mode !== "on" && mode !== "off")) {
      return m.reply(
        `🎛️ *KONTROL SISTEM Taqat*\n\n` +
        `Feature kendali bunyadi ke liye menghidupkan ya mematikan tamam sistem potongan taqat bot secara global.\n\n` +
        `*STATUS Waqt Ye:*\n` +
        `- Mode: *${currentStatus ? "AKTIF 🔋" : "NONAKTIF (UNLIMITED) ♾️"}*\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}sistemenergi on* — Menghidupkan potongan taqat\n` +
        `- *${m.prefix}sistemenergi off* — Mematikan potongan taqat (Unlimited mode)\n\n` +
        `*CONTOH PENGGUNAAN:*\n` +
        `- *${m.prefix}sistemenergi on*`
      );
    }
  
    await m.react("🕕");
    
    const isEnabled = mode === "on";
    
    db.setting("energi", isEnabled);
    await db.save();
  
    await m.react("✅");
    return m.reply(
      `✅ *STATUS SISTEM Taqat Kamyab Tabdeel kiya gaya*\n\n` +
      `Sistem Taqat kini telah kamyab di-*${isEnabled ? "HIDUPKAN" : "MATIKAN"}*.\n\n` +
      `*Status Terkini:*\n` +
      `- Mode: *${isEnabled ? "AKTIF 🔋" : "NONAKTIF (UNLIMITED) ♾️"}*\n\n` +
      `_Semua perubahan ho chuka tersimpan aur akan segera diterapkan par sistem bot._`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
