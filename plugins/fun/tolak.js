// cr: Abdul MD
// fun/tolak — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/tolak.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tolak",
  "command": [
    "reject",
    "no",
    "gaktau"
  ],
  "category": "fun",
  "desc": "Menolak tembakan se seseorang",
  "usage": ".tolak @tag",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/tolak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tolak.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "tolak",
    alias: ["reject", "no", "gaktau"],
    category: "fun",
    description: "Menolak tembakan se seseorang",
    usage: ".tolak @tag",
    example: ".tolak @628xxx",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const rejectionQuotes = [
    "Sabar ya, yang lebih baik pasti datang! 🌟",
    "Belum jodoh bukan berarti tidak ada jodoh 💪",
    "Move on! Banyak ikan di laut! 🐟",
    "Yang sabar ya, cinta sejati akan datang 💕",
    "Jangan patah semangat, tetap semangat! 🔥",
    "Penolakan adalah awal dari keberhasilan 💪",
    "Masih banyak kesempatan di luar sana! ✨",
    "Yakin masih ada yang lebih cocok buat kamu! 🌈",
  ];
  
  async function handler(m, { sock }) {
    const db = getDatabase();
  
    let shooterJid = null;
  
    if (m.quoted) {
      shooterJid = m.quoted.sender;
    } else if (m.mentionedJid?.[0]) {
      shooterJid = m.mentionedJid[0];
    }
  
    if (!shooterJid) {
      const sessions = global.tembakSessions || {};
      const mySession = Object.entries(sessions).find(
        ([key, val]) => val.target === m.sender && val.chat === m.chat,
      );
  
      if (mySession) {
        shooterJid = mySession[1].shooter;
      }
    }
  
    if (!shooterJid) {
      return m.reply(
        `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
          `> Paigham ko reply karein tembakan + \`${m.prefix}tolak\`\n` +
          `> Ya \`${m.prefix}tolak @tag\``,
      );
    }
  
    if (shooterJid === m.sender) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi sakta hai menolak diri sendiri!`);
    }
  
    if (shooterJid === m.botNumber) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Bot nahi punya hati ke liye ditolak!`);
    }
  
    let shooterData = db.getUser(shooterJid) || {};
    let myData = db.getUser(m.sender) || {};
  
    if (!shooterData.fun) shooterData.fun = {};
    if (!myData.fun) myData.fun = {};
  
    if (
      shooterData.fun.pasangan !== m.sender &&
      shooterData.fun.tembakTarget !== m.sender
    ) {
      return m.reply(
        `❌ *ᴛɪᴅᴀᴋ ᴍᴇɴᴇᴍʙᴀᴋ*\n\n` +
          `> @${shooterJid.split("@")[0]} nahi ho raha menembakmu`,
        { mentions: [shooterJid] },
      );
    }
  
    delete shooterData.fun.pasangan;
    delete shooterData.fun.tembakTarget;
    delete myData.fun.pasangan;
  
    if (!shooterData.fun.ditolakCount) shooterData.fun.ditolakCount = 0;
    shooterData.fun.ditolakCount++;
  
    db.setUser(shooterJid, shooterData);
    db.setUser(m.sender, myData);
  
    const sessionKey = `${m.chat}_${m.sender}`;
    if (global.tembakSessions?.[sessionKey]) {
      delete global.tembakSessions[sessionKey];
    }
  
    const quote =
      rejectionQuotes[Math.floor(Math.random() * rejectionQuotes.length)];
  
    await m.react("💔");
    const ctx = saluranCtx();
    ctx.mentionedJid = [m.sender, shooterJid];
  
    await m.reply(
      `💔 *WADUHH, Jo SABAR YAK* @${shooterJid.split("@")[0]}\n\n` +
        `@${m.sender.split("@")[0]} menolak @${shooterJid.split("@")[0]} sebagai pacarnya\n\n` +
        `Sabar ya, abhi bhi banyak jo lain! 😢`,
      { contextInfo: ctx },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
