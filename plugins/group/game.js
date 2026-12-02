// cr: Abdul MD
// group/game — satu file: metadata + kode feature (gabungan se engine3/plugins/group/game.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "game",
  "command": [
    "game",
    "togglegame"
  ],
  "category": "group",
  "desc": "Mengaktifkan ya menonaktifkan Feature game di Group",
  "usage": ".game <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/game", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "game",
    alias: ["togglegame"],
    category: "group",
    description: "Mengaktifkan ya menonaktifkan feature game di group",
    usage: ".game <on/off>",
    example: ".game on",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const args = m.text?.trim()?.toLowerCase();
  
    if (args !== "on" && args !== "off") {
      return m.reply(
        `🎮 *Feature GAME Group*\n\n` +
          `Istemal karein command ye ke liye mengatur akses member ke feature game.\n\n` +
          `• *${m.prefix}game on* - Member sakta hai main game\n` +
          `• *${m.prefix}game off* - Member nahi sakta hai main game\n\n` +
          `*Note:* Admin tetap sakta hai mengakses game meskipun dimatikan.`,
      );
    }
  
    const db = getDatabase();
    const group = db.getGroup(m.chat) || db.setGroup(m.chat);
  
    const isEnable = args === "on";
  
    if (group.game === isEnable) {
      return m.reply(`🎮 Feature game ho chuka *${isEnable ? "AKTIF" : "NONAKTIF"}* di group ye.`);
    }
  
    group.game = isEnable;
    db.setGroup(m.chat, group);
  
    await m.react("✅");
    return m.reply(
      `✅ Kamyab *${isEnable ? "MENGAKTIFKAN" : "MENONAKTIFKAN"}* feature game di group ye!\n\n` +
      (isEnable
        ? `Member abhi sakta hai menggunakan sab command di menu game.`
        : `Member nahi akan sakta hai menggunakan command game dobara.`),
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
