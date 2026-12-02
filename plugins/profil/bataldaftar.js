// cr: Abdul MD
// user/bataldaftar — satu file: metadata + kode feature (gabungan se engine3/plugins/user/bataldaftar.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bataldaftar",
  "command": [
    "bataldaftar",
    "cancelreg",
    "canceldaftar",
    "regcancel"
  ],
  "category": "profil",
  "desc": "cancel karein sesi pendaftaran jo sedang Active",
  "usage": ".bataldaftar",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/bataldaftar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bataldaftar.js'
  const __hmExports = {};
  const { clearRegistrationSession } = require("../../lib/ext/plugins/e3/user/daftar.js");
  
  const pluginConfig = {
    name: "bataldaftar",
    alias: ["cancelreg", "canceldaftar", "regcancel"],
    category: "user",
    description: "cancel karein sesi pendaftaran jo ho raha on",
    usage: ".bataldaftar",
    example: ".bataldaftar",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
    skipRegistration: true,
  };
  
  async function handler(m) {
    const canceled = clearRegistrationSession(m.sender);
  
    if (!canceled) {
      return m.reply(`❌ Aap nahi punya sesi pendaftaran on.`);
    }
  
    return m.reply(
      `✅ Sesi pendaftaran kamyab dibatalkan.\n\n` +
        `> Shuru karein dobara ke sath: \`${m.prefix}daftar\``,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
