// cr: Abdul MD
// owner/onlyadmin — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/onlyadmin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "onlyadmin",
  "command": [
    "onlyadmin",
    "selfadmin",
    "publicadmin"
  ],
  "category": "owner",
  "desc": "sirf admin Group jo bisa akses command bot",
  "usage": ".onlyadmin on/off",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/onlyadmin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlyadmin.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'onlyadmin',
      alias: ['selfadmin', 'publicadmin', 'adminonly'],
      category: 'owner',
      description: 'Sirf admin group jo sakta hai akses command bot',
      usage: '.onlyadmin on/off',
      example: '.onlyadmin on',
      isOwner: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const args = m.args[0]?.toLowerCase()
      const cmd = m.command.toLowerCase()
      const current = db.setting('onlyAdmin') || false
  
      if (cmd === 'selfadmin') {
          if (current) {
              db.setting('onlyAdmin', false)
              await m.react('❌')
              return m.reply('❌ *ᴏɴʟʏᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*\n\n> Bot bisa diakses semua orang')
          }
          db.setting('onlyAdmin', true)
          db.setting('selfAdmin', false)
          db.setting('publicAdmin', false)
          await m.react('✅')
          return m.reply(
              '✅ *ᴏɴʟʏᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*\n\n' +
              '╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n' +
              '┃ ✅ Admin grup\n' +
              '┃ ✅ Owner bot\n' +
              '┃ ❌ Member biasa\n' +
              '╰┈┈⬡\n\n' +
              '> Gunakan `.onlyadmin off` untuk menonaktifkan'
          )
      }
  
      if (cmd === 'publicadmin') {
          if (current) {
              db.setting('onlyAdmin', false)
              await m.react('❌')
              return m.reply('❌ *ᴏɴʟʏᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*\n\n> Bot bisa diakses semua orang')
          }
          db.setting('onlyAdmin', true)
          db.setting('selfAdmin', false)
          db.setting('publicAdmin', false)
          await m.react('✅')
          return m.reply(
              '✅ *ᴏɴʟʏᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*\n\n' +
              '╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n' +
              '┃ ✅ Admin grup\n' +
              '┃ ✅ Owner bot\n' +
              '┃ ✅ Private chat (semua)\n' +
              '┃ ❌ Member biasa di grup\n' +
              '╰┈┈⬡\n\n' +
              '> Gunakan `.onlyadmin off` untuk menonaktifkan'
          )
      }
  
      if (!args || args === 'status') {
          return m.reply(
              `🔒 *ᴏɴʟʏᴀᴅᴍɪɴ*\n\n` +
              `> Status: ${current ? '✅ Aktif' : '❌ Nonaktif'}\n\n` +
              `*Penggunaan:*\n` +
              `> \`.onlyadmin on\` — On karein\n` +
              `> \`.onlyadmin off\` — Off karein\n\n` +
              `_Hanya admin group, owner, aur private chat jo sakta hai akses bot_`
          )
      }
  
      if (args === 'on') {
          if (current) return m.reply('⚠️ OnlyAdmin ho chuka on.')
          db.setting('onlyAdmin', true)
          db.setting('selfAdmin', false)
          db.setting('publicAdmin', false)
          await m.react('✅')
          return m.reply(
              '✅ *ᴏɴʟʏᴀᴅᴍɪɴ ᴀᴋᴛɪꜰ*\n\n' +
              '╭┈┈⬡「 🔒 *ᴀᴋsᴇs* 」\n' +
              '┃ ✅ Admin grup\n' +
              '┃ ✅ Owner bot\n' +
              '┃ ✅ Private chat (semua)\n' +
              '┃ ❌ Member biasa di grup\n' +
              '╰┈┈⬡'
          )
      }
  
      if (args === 'off') {
          if (!current) return m.reply('⚠️ OnlyAdmin ho chuka off.')
          db.setting('onlyAdmin', false)
          await m.react('❌')
          return m.reply('❌ *ᴏɴʟʏᴀᴅᴍɪɴ ɴᴏɴᴀᴋᴛɪꜰ*\n\n> Bot bisa diakses semua orang')
      }
  
      return m.reply('❌ Argumen ghalat hai. Istemal karein: `on` ya `off`')
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
