// cr: Abdul MD
// downloads/gimage — satu file: metadata + kode feature (gabungan se engine7/plugins/downloads/gimage.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gimage",
  "command": [
    "gimage",
    "image"
  ],
  "category": "search",
  "desc": "search karein aur mendownload Image se Google",
  "usage": ".gimage [nama gambar]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloads").split('\\').join('/')
module.exports = __hm.plugin("downloads/gimage", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gimage.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'gimage',
      alias: ['googleimage', 'image'],
      category: 'downloads',
      description: 'Talash kar raha aur mendownload tasveer se Google',
      usage: '.gimage [naam tasveer]',
      example: '.gimage pemandangan aesthetic',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 3,
      isEnabled: true
  }
  
  async function handler(m, { sock, text }) {
      if (!text) return m.reply(`⚠️ *Input Ghalat*\n\nPenggunaan: *${pluginConfig.usage}*\nMisaal: ${pluginConfig.example}`)
  
      await m.reply('⏳ *Ho raha talash kar raha tasveer...*')
  
      try {
          // Menggunakan public scrapper API ke liye mengambil tasveer se Google Images
          const response = await axios.get(`https://api.vreden.web.id/api/gimage?query=${encodeURIComponent(text)}`)
          
          // Memastikan struktur response API valid
          if (!response.data || response.data.status !== 200 || !response.data.result) {
              return await m.reply('❌ Tasveer nahi mila ya API ho raha gangguan.')
          }
  
          const images = response.data.result
          if (images.length === 0) return await m.reply('❌ Nahi maujood hai nateeja tasveer.')
  
          // Mengambil tasveer pertama secara acak se 3 nateeja teratas agar zyada bervariasi
          const randomIndex = Math.floor(Math.random() * Math.min(images.length, 3))
          const imageUrl = images[randomIndex]
  
          // Mengirimkan tasveer menggunakan socket Baileys bawaan bot-mu
          await sock.sendMessage(m.chat, { 
              image: { url: imageUrl }, 
              caption: `✨ *Nateeja Talash Tasveer:* "${text}"` 
          }, { quoted: m })
  
      } catch (error) {
          console.error('Google Image Plugin Error:', error)
          await m.reply(`❌ *Nakaam*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
