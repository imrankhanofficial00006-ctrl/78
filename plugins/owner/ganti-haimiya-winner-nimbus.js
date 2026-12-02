// cr: Abdul MD
// owner/badlein-haimiya-jeetne wala — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/badlein-haimiya-jeetne wala.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-haimiya-winner.jpg",
  "command": [
    "ganti-haimiya-winner.jpg",
    "gantihaimiyawinner",
    "sethaimiyawinner",
    "gantihaimiyawinner",
    "sethaimiyawinner"
  ],
  "category": "owner",
  "desc": "change karein Image haimiya-winner.jpg (thumbnail game winner)",
  "usage": ".ganti-haimiya-winner.jpg (reply/kirim gambar)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-winner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-winner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-haimiya-winner.jpg',
      alias: ['gantihaimiyawinner', 'sethaimiyawinner'],
      category: 'owner',
      description: 'Badlein tasveer haimiya-jeetne wala.jpg (thumbnail game jeetne wala)',
      usage: '.badlein-haimiya-jeetne wala.jpg (reply/bhejein tasveer)',
      example: '.ganti-haimiya-winner.jpg',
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
          return m.reply(`🏆 *ɢᴀɴᴛɪ Haimiya-ᴡɪɴɴᴇʀ.ᴊᴘɢ*\n\n> Bhejein/reply tasveer ke liye mengganti\n> File: assets/images/haimiya-jeetne wala.jpg`)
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
              const newUrl = await updateAssetUrl('haimiya-winner', buffer, 'haimiya-winner.jpg')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer haimiya-jeetne wala.jpg telah diganti ke URL naya:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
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
