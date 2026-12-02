// cr: Abdul MD
// group/selfthisgc — satu file: metadata + kode feature (gabungan se engine3/plugins/group/selfthisgc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "selfthisgc",
  "command": [
    "selfthisgc",
    "selfgc",
    "selfgroup",
    "selfthisgroup"
  ],
  "category": "group",
  "desc": "Aktifkan mode self sirf di Group ini",
  "usage": ".selfthisgc",
  "owner": true,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/selfthisgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/selfthisgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  const pluginConfig = {
    name: "selfthisgc",
    alias: ["selfgc", "selfgroup", "selfthisgroup"],
    category: "group",
    description: "On karein mode self sirf di group ye",
    usage: ".selfthisgc",
    example: ".selfthisgc",
    isOwner: true,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const selfGroups = db.setting("selfGroups") || [];
    const publicGroups = db.setting("publicGroups") || [];
  
    const isSelfGroup = selfGroups.includes(m.chat);
  
    if (isSelfGroup) {
      return m.reply(
        `ℹ️ *ɢʀᴜᴘ ɪɴɪ sᴜᴅᴀʜ ᴍᴏᴅᴇ sᴇʟꜰ*\n\n` +
          `> Bot sirf merespon owner & bot sendiri\n\n` +
          `_Gunakan ${m.prefix}publicthisgc ke liye membuka akses_`,
      );
    }
  
    if (!selfGroups.includes(m.chat)) {
      db.setting("selfGroups", [...selfGroups, m.chat]);
    }
  
    const updatedPublic = publicGroups.filter((id) => id !== m.chat);
    db.setting("publicGroups", updatedPublic);
  
    m.react("🔒");
    return m.reply(
      `🔒 *ᴍᴏᴅᴇ sᴇʟꜰ ᴀᴋᴛɪꜰ*\n\n` +
        `> Bot di group ye abhi sirf merespon:\n` +
        `> • Owner bot\n` +
        `> • Bot sendiri (fromMe)\n\n` +
        `📋 *Group lain nahi terpengaruh*\n\n` +
        `_Gunakan ${m.prefix}publicthisgc ke liye membuka akses_`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
