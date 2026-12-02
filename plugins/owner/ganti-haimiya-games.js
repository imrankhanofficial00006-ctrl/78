// cr: Abdul MD
// owner/badlein-haimiya-games — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/badlein-haimiya-games.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-haimiya-games.jpg",
  "command": [
    "ganti-haimiya-games.jpg",
    "gantigames",
    "sethaimiyagames"
  ],
  "category": "owner",
  "desc": "change karein Image haimiya-games.jpg (thumbnail games)",
  "usage": ".ganti-haimiya-games.jpg (reply/kirim gambar)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-games", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-games.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-haimiya-games.jpg',
      alias: ['gantigames', 'sethaimiyagames'],
      category: 'owner',
      description: 'Badlein tasveer haimiya-games.jpg (thumbnail games)',
      usage: '.badlein-haimiya-games.jpg (reply/bhejein tasveer)',
      example: '.ganti-haimiya-games.jpg',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      
      if (!isImage) {
          return m.reply(`🖼️ *ɢᴀɴᴛɪ Haimiya-ɢᴀᴍᴇs.ᴊᴘɢ*\n\n> Bhejein/reply tasveer ke liye mengganti\n> File: assets/images/haimiya-games.jpg`)
      }
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(`❌ Nakaam mendownload tasveer`)
          }
          
          await m.reply(`⏳ Ho raha mengupload tasveer...`)
          try {
              const newUrl = await updateAssetUrl('haimiya-games', buffer, 'haimiya-games.jpg')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer haimiya-games.jpg telah diganti ke URL naya:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
          } catch (e) {
              m.reply(`❌ Nakaam mengupload tasveer: ${e.message}`)
          }
      } catch (error) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
