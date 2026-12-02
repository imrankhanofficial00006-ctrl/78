// cr: Abdul MD
// owner/badlein-vx-mp3 — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/badlein-vx-mp3.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ganti-vx.mp3",
  "command": [
    "ganti-vx.mp3",
    "gantivxaudio",
    "setvxaudio"
  ],
  "category": "owner",
  "desc": "change karein audio vx.mp3",
  "usage": ".ganti-vx.mp3 (reply/kirim audio atau URL)",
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
module.exports = __hm.plugin("owner/ganti-vx-mp3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-vx-mp3.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
      name: 'ganti-vx.mp3',
      alias: ['gantivxaudio', 'setvxaudio'],
      category: 'owner',
      description: 'Badlein audio vx.mp3',
      usage: '.badlein-vx.mp3 (reply/bhejein audio ya URL)',
      example: '.ganti-vx.mp3',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Aset ye abhi berupa URL di config.assets (nahi hai file di folder assets/)
  const KEYS = ['audio/vx']
  const LABEL = 'vx.mp3'
  
  async function handler(m, { sock }) {
      const arg = (m.args && m.args[0] ? String(m.args[0]) : '').trim()
  
      // .badlein-vx.mp3 reset → balik ke URL bawaan di config.js
      if (arg.toLowerCase() === 'reset') {
          KEYS.forEach(k => hsAsset.setUrl(k, ''))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Override URL ke liye ${LABEL} delete kiya gaya, balik istemal karein URL di config.js`)
      }
  
      // .badlein-vx.mp3 https://... → set URL langsung
      if (/^https?:\/\//i.test(arg)) {
          KEYS.forEach(k => hsAsset.setUrl(k, arg))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> ${LABEL} abhi istemal karein URL:\n> ${arg}`)
      }
  
      const isMedia = m.type === 'audioMessage' || (m.quoted && m.quoted.type === 'audioMessage')
      if (!isMedia) {
          return m.reply(
              `🎵 *ɢᴀɴᴛɪ ${LABEL.toUpperCase()}*\n\n` +
              `> Bhejein/reply audio, ya bhejein link URL langsung\n` +
              `> Key config: ${KEYS.join(', ')}\n` +
              `> Ketik \`reset\` ke liye balik ke URL di config.js`
          )
      }
  
      try {
          await m.react('🕕')
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
  
          if (!buffer) {
              await m.react('❌')
              return m.reply(`❌ *Gomen ne~* Nakaam mendownload audio~ 🥺`)
          }
  
          // upload ke hosting (Catbox = permanen), lalu save karein URL-nya
          const hostedUrl = await uploadToCatbox(buffer, LABEL)
          KEYS.forEach(k => hsAsset.setUrl(k, hostedUrl))
  
          await m.react('✅')
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> ${LABEL} telah diganti\n> URL: ${hostedUrl}\n> Tersimpan di database/main/assetUrls.json`)
      } catch (error) {
          await m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai udah koshish karein jo terbaik tapi nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
