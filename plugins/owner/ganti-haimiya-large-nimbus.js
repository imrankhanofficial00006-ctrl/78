// cr: Abdul MD
// owner/badlein-haimiya-large — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/badlein-haimiya-large.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "haimiya-large",
  "command": [
    "haimiya-large",
    "sethaimiyalarge",
    "gantihaimiyalarge",
    "sethaimiyalarge",
    "gantihaimiyalarge"
  ],
  "category": "owner",
  "desc": "Preset: change karein Image Abdul MD.jpg, serta haimiya-v7 hingga haimiya-v11.jpg sekaligus",
  "usage": ".haimiya-large (reply/kirim gambar)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-large", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-large.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'haimiya-large',
      alias: ['sethaimiyalarge', 'gantihaimiyalarge'],
      category: 'owner',
      description: 'Preset: Badlein tasveer Abdul MD.jpg, serta haimiya-v7 hingga haimiya-v11.jpg sekaligus',
      usage: '.haimiya-large (reply/bhejein tasveer)',
      example: '.haimiya-large',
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
          return m.reply(`🖼️ *Abdul MD ʟᴀʀɢᴇ ᴘʀᴇsᴇᴛ*\n\n> Bhejein/reply tasveer ke liye mengganti kumpulan foto besar (Abdul MD.jpg, haimiya-v8.jpg, haimiya-v10.jpg) sekaligus.\n> Pastikan rasio tasveer sesuai ke sath jo diinginkan.`)
      }
      
      await m.react('🕕')
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              await m.react('❌')
              return m.reply(`❌ Nakaam mendownload tasveer`)
          }
          
          const targetImages = [
              'Abdul MD.jpg',
              'haimiya-v8.jpg',
              'haimiya-v10.jpg'
          ]
          
          const assetsDir = path.join(process.cwd(), 'assets', 'images')
          if (!fs.existsSync(assetsDir)) {
              fs.mkdirSync(assetsDir, { recursive: true })
          }
          
          for (const imgName of targetImages) {
              const targetPath = path.join(assetsDir, imgName)
              fs.writeFileSync(targetPath, buffer)
          }
          
          await m.react('✅')
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer bundle *haimiya-large* kamyab diganti secara massal.\n> Mencakup: ${targetImages.join(', ')}\n> Restart bot agar tasveer nahi langsung berubah.`)
          
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
