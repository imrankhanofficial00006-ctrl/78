// cr: Abdul MD
// owner/gantihaimiyamenujpg — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/gantihaimiyamenujpg.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ganti-haimiya-menu.jpg",
  "command": [
    "ganti-haimiya-menu.jpg",
    "ganhaimiyamenu",
    "sethaimiyamenu"
  ],
  "category": "owner",
  "desc": "change karein Image Abdul MD.jpg (thumbnail menu)",
  "usage": ".ganti-haimiya-menu.jpg (reply/kirim gambar)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/gantihaimiyamenujpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gantihaimiyamenujpg.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'ganti-haimiya-menu.jpg',
      alias: ['ganhaimiyamenu', 'sethaimiyamenu'],
      category: 'owner',
      description: 'Badlein tasveer Abdul MD.jpg (thumbnail menu)',
      usage: '.badlein-haimiya-menu.jpg (reply/bhejein tasveer)',
      example: '.ganti-haimiya-menu.jpg',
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
          return m.reply(`🖼️ *ɢᴀɴᴛɪ Abdul MD.jpg*\n\n> Bhejein/reply tasveer ke liye mengganti\n> File: assets/images/haimiya.jpg`)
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
          
          const targetPath = path.join(process.cwd(), 'assets', 'images', 'Abdul MD.jpg')
          
          const dir = path.dirname(targetPath)
          if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir, { recursive: true })
          }
          
          fs.writeFileSync(targetPath, buffer)
          
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer Abdul MD.jpg telah diganti\n> Restart bot ke liye melihat perubahan`)
          
      } catch (error) {
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
