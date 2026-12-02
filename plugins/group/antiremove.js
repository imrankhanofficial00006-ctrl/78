// cr: Abdul MD
// group/antiremove — satu file: metadata + kode feature (gabungan se engine3/plugins/group/antiremove.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antiremove",
  "command": [
    "antiremove",
    "antihapus",
    "ar"
  ],
  "category": "group",
  "desc": "Mengaktifkan/menonaktifkan anti delete karein Message di Group",
  "usage": ".antiremove <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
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
module.exports = __hm.plugin("group/antiremove", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antiremove.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'antiremove',
      alias: ['antidelete', 'antihapus', 'ar'],
      category: 'group',
      description: 'Mengaktifkan/menonaktifkan anti delete karein paigham di group',
      usage: '.antiremove <on/off>',
      example: '.antiremove on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: false
  }
  
  async function handler(m, { sock, db }) {
      const action = (m.args || [])[0]?.toLowerCase()
      const group = db.getGroup(m.chat) || {}
  
      if (!action) {
          const status = group.antiremove || 'off'
          await m.reply(
              `🗑️ *AntiRemove*\n\n` +
              `> Status: *${status === 'on' ? '✅ Aktif' : '❌ Nonaktif'}*\n\n` +
              `> \`.antiremove on/off\``
          )
          return
      }
  
      if (action === 'on') {
          db.setGroup(m.chat, { ...group, antiremove: 'on' })
          m.react('✅')
          await m.reply(`✅ *AntiRemove diaktifkan*\n> Paigham jo delete kiya gaya akan di-forward ulang.`)
          return
      }
  
      if (action === 'off') {
          db.setGroup(m.chat, { ...group, antiremove: 'off' })
          m.react('❌')
          await m.reply(`❌ *AntiRemove dinonaktifkan*`)
          return
      }
  
      await m.reply(`❌ Istemal karein \`.antiremove on\` ya \`.antiremove off\``)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
