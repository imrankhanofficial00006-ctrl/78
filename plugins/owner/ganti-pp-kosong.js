// cr: Abdul MD
// owner/badlein-pp-khali — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/badlein-pp-khali.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-pp-kosong.jpg",
  "command": [
    "ganti-pp-kosong.jpg",
    "gantippkosong",
    "setppkosong"
  ],
  "category": "owner",
  "desc": "change karein Image pp-kosong.jpg",
  "usage": ".ganti-pp-kosong.jpg (reply/kirim gambar)",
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
module.exports = __hm.plugin("owner/ganti-pp-kosong", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-pp-kosong.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-pp-kosong.jpg',
      alias: ['gantippkosong', 'setppkosong'],
      category: 'owner',
      description: 'Badlein tasveer pp-khali.jpg',
      usage: '.badlein-pp-khali.jpg (reply/bhejein tasveer)',
      example: '.ganti-pp-kosong.jpg',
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
      if (!isImage) return m.reply(`🖼️ *ɢᴀɴᴛɪ PP-Khali.JPG*\n\n> Bhejein/reply tasveer ke liye mengganti\n> File: assets/images/pp-khali.jpg`)
      try {
          let buffer = m.quoted && m.quoted.isMedia ? await m.quoted.download() : await m.download()
          if (!buffer) return m.reply('❌ Nakaam mendownload tasveer')
          await m.reply(`⏳ Ho raha mengupload tasveer...`)
          try {
              const newUrl = await updateAssetUrl('pp-kosong', buffer, 'pp-kosong.jpg')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer pp-khali.jpg telah diganti ke URL naya:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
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
