// cr: Abdul MD
// group/anticulik — satu file: metadata + kode feature (gabungan se engine3/plugins/group/anticulik.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "anticulik",
  "command": [
    "anticulik",
    "antikidnap",
    "antiileng",
    "anticulikgc"
  ],
  "category": "group",
  "desc": "Bot automatic keluar Group jika ditambah tanpa izin",
  "usage": ".anticulik on/off",
  "owner": true,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/anticulik", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anticulik.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  
  const pluginConfig = {
    name: "anticulik",
    alias: ["antikidnap", "antiileng", "anticulikgc"],
    category: "group",
    description: "Bot automatic bahir niklein group agar ditambah baghair izin",
    usage: ".anticulik on/off",
    example: ".anticulik on",
    isOwner: true,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const option = m.text?.toLowerCase()?.trim();
  
    if (!option) {
      const status = db.setting("anticulik") || "off";
  
      return m.reply(
        `🛡️ *Anti Culik*\n\n` +
          `Bot akan automatic bahir niklein se group agar ditambah oleh shakhs jo nahi dikenal baghair izin.\n\n` +
          `*STATUS:*\n` +
          `> Mode: *${status === "on" ? "Aktif ✅" : "Nonaktif ❌"}*\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}anticulik on* — On karein\n` +
          `> *${m.prefix}anticulik off* — Off karein\n\n` +
          `_Jika on, bot sirf sakta hai join via *${m.prefix}join* ya ditambah oleh owner_`
      );
    }
  
    if (option === "on") {
      db.setting("anticulik", "on");
      const ctx = saluranCtx();
      return m.reply(
        `🛡️ *Anti Culik On*\n\n` +
          `> Bot akan bahir niklein automatic agar ditambah baghair izin\n` +
          `> Satu-satunya cara bot sakta hai join: *${m.prefix}join* oleh owner\n\n` +
          `_Member jo add kar raha bot akan diberi peringatan_`,
        { contextInfo: ctx }
      );
    }
  
    if (option === "off") {
      db.setting("anticulik", "off");
      return m.reply(
        `🛡️ *Anti Culik Off*\n\n` +
          `> Bot nahi akan bahir niklein automatic agar ditambah ke group\n` +
          `> Siapapun sakta hai menambahkan bot ke group`
      );
    }
  
    return m.reply(
      `❌ *Opsi Nahi Valid*\n\n> Istemal karein *${m.prefix}anticulik on* ya *${m.prefix}anticulik off*`
    );
  }
  
  async function handleAntiCulik(event, sock, db) {
    if (event.action !== "add") return false;
  
    const botNumber =
      sock.user?.id?.split(":")[0] || sock.user?.id?.split("@")[0];
    const botLid = sock.user?.id;
  
    const isBotAdded = (event.participants || []).some((p) => {
      const rJid = typeof p === "object" && p !== null ? p.phoneNumber || p.id : p;
      if (typeof rJid !== "string") return false;
      const pNum = rJid.split("@")[0].split(":")[0];
      return (
        pNum === botNumber ||
        rJid === botLid ||
        rJid.includes(botNumber)
      );
    });
  
    if (!isBotAdded) return false;
  
    const anticulikStatus = db.setting("anticulik") || "off";
    if (anticulikStatus !== "on") return false;
  
    const inviter = event.author || "";
    const ownerNumbers = (global.owner || []).map((o) =>
      typeof o === "string" ? o.split("@")[0] : o
    );
    const inviterNum = inviter.split("@")[0].split(":")[0];
  
    const isOwnerInviter =
      inviterNum === botNumber ||
      ownerNumbers.includes(inviterNum) ||
      inviter === botLid;
  
    if (isOwnerInviter) return false;
  
    const inviterMention = inviter
      ? `@${inviter.split("@")[0]}`
      : "seseorang";
  
    await sock.sendMessage(event.id, {
      text:
        `🛡️ *Anti Culik*\n\n` +
        `Minimal izin dulu ya bang, mat asal culik 🗿\n\n` +
        `> Bot ditambah oleh ${inviterMention} baghair izin\n` +
        `> Bot akan bahir niklein se group ye\n\n` +
        `_Hubungi owner ke liye menambahkan bot ke sath cara jo benar_`,
      contextInfo: saluranCtx(),
      mentionedJid: inviter ? [inviter] : [],
    });
  
    await new Promise((r) => setTimeout(r, 2000));
    await sock.groupLeave(event.id);
    return true;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "handleAntiCulik", { enumerable: true, get: () => handleAntiCulik });
  return __hmExports
})
