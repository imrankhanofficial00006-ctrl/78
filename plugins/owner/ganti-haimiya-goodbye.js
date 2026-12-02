// cr: Abdul MD
// owner/badlein-haimiya-goodbye — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/badlein-haimiya-goodbye.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-haimiya-goodbye.jpg",
  "command": [
    "ganti-haimiya-goodbye.jpg",
    "gantigoodbye",
    "sethaimiyagoodbye"
  ],
  "category": "owner",
  "desc": "change karein Image haimiya-goodbye.jpg (thumbnail goodbye)",
  "usage": ".ganti-haimiya-goodbye.jpg (reply/kirim gambar)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-goodbye", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-goodbye.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-haimiya-goodbye.jpg',
      alias: ['gantigoodbye', 'sethaimiyagoodbye'],
      category: 'owner',
      description: 'Badlein tasveer haimiya-goodbye.jpg (thumbnail goodbye)',
      usage: '.badlein-haimiya-goodbye.jpg (reply/bhejein tasveer)',
      example: '.ganti-haimiya-goodbye.jpg',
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
          return m.reply(`🖼️ *ɢᴀɴᴛɪ Haimiya-ɢᴏᴏᴅʙʏᴇ.ᴊᴘɢ*\n\n> Bhejein/reply tasveer ke liye mengganti\n> File: assets/images/haimiya-goodbye.jpg`)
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
              const newUrl = await updateAssetUrl('haimiya-goodbye', buffer, 'haimiya-goodbye.jpg')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer haimiya-goodbye.jpg telah diganti ke URL naya:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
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
