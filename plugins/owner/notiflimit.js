// cr: Abdul MD
// user/notiflimit — satu file: metadata + kode feature (gabungan se engine3/plugins/user/notiflimit.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notiflimit",
  "command": [
    "notiflimit",
    "notifenergi"
  ],
  "category": "owner",
  "desc": "Mengaktifkan ya mematikan notifikasi potong limit secara global.",
  "usage": ".notiflimit",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/notiflimit", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notiflimit.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: "notiflimit",
      alias: ["notifenergi"],
      category: "owner",
      description: "Mengaktifkan ya mematikan notifikasi potong limit secara global.",
      usage: ".notiflimit",
      example: ".notiflimit",
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const db = getDatabase();
  
      const currentStatus = db.setting("notiflimit") ?? false;
      db.setting("notiflimit", !currentStatus);
  
      const newStatus = db.setting("notiflimit") ? "AKTIF ✅" : "MATI ❌";
  
      await m.reply(`*NOTIFIKASI LIMIT (GLOBAL)*\n\nStatus waqt ye: *${newStatus}*\n\n> Jab on, bot akan selalu memberitahu sisa limit Sab User har kali maujood hai pemotongan waqt menggunakan feature bot.`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
