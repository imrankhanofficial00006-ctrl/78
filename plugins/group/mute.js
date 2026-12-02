// cr: Abdul MD
// group/mute — satu file: metadata + kode feature (gabungan se engine3/plugins/group/mute.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mute",
  "command": [
    "bisukan"
  ],
  "category": "group",
  "desc": "Bisukan seluruh Group (sirf admin jo bisa bhejein Message)",
  "usage": ".mute",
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
module.exports = __hm.plugin("group/mute", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mute.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'mute',
      alias: ['bisukan'],
      category: 'group',
      description: 'Bisukan tamam group (sirf admin jo sakta hai bhejein paigham)',
      usage: '.mute',
      example: '.mute',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m, { sock }) {
      const db = getDatabase()
      const group = db.getGroup(m.chat) || {}
      const groupName = m.groupMetadata.subject
  
      if (group.mute) return m.reply('❌ Group ho chuka mein keadaan mute.')
  
      db.setGroup(m.chat, { ...group, mute: true })
      m.reply(`✅ Group *${groupName}* kamyab di-mute oleh @${m.sender.split('@')[0]}\n\nHanya admin jo sakta hai bhej raha paigham.\nKetik *${m.prefix}unmute* ke liye membuka wapis.`, { mentions: [m.sender] })
  }
  
  function isMuted(groupJid, db) {
      const group = db.getGroup(groupJid) || {}
      return !!group.mute
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "isMuted", { enumerable: true, get: () => isMuted });
  return __hmExports
})
