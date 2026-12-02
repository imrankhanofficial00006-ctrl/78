// cr: Abdul MD
// owner/badlein-vx-reply-v4-mp4 — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/badlein-vx-reply-v4-mp4.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ganti-vx-reply-v4.mp4",
  "command": [
    "ganti-vx-reply-v4.mp4",
    "gantivxreplyv4",
    "setvxreplyv4"
  ],
  "category": "owner",
  "desc": "change karein video vx-reply-v4.mp4",
  "usage": ".ganti-vx-reply-v4.mp4 (reply/kirim video atau URL)",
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
module.exports = __hm.plugin("owner/ganti-vx-reply-v4-mp4", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-vx-reply-v4-mp4.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
      name: 'ganti-vx-reply-v4.mp4',
      alias: ['gantivxreplyv4', 'setvxreplyv4'],
      category: 'owner',
      description: 'Badlein video vx-reply-v4.mp4',
      usage: '.badlein-vx-reply-v4.mp4 (reply/bhejein video ya URL)',
      example: '.ganti-vx-reply-v4.mp4',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Aset ye abhi berupa URL di config.assets (nahi hai file di folder assets/)
  const KEYS = ['video/vx-reply-v4']
  const LABEL = 'vx-reply-v4.mp4'
  
  async function handler(m, { sock }) {
      const arg = (m.args && m.args[0] ? String(m.args[0]) : '').trim()
  
      // .badlein-vx-reply-v4.mp4 reset → balik ke URL bawaan di config.js
      if (arg.toLowerCase() === 'reset') {
          KEYS.forEach(k => hsAsset.setUrl(k, ''))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Override URL ke liye ${LABEL} delete kiya gaya, balik istemal karein URL di config.js`)
      }
  
      // .badlein-vx-reply-v4.mp4 https://... → set URL langsung
      if (/^https?:\/\//i.test(arg)) {
          KEYS.forEach(k => hsAsset.setUrl(k, arg))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> ${LABEL} abhi istemal karein URL:\n> ${arg}`)
      }
  
      const isMedia = m.type === 'videoMessage' || (m.quoted && m.quoted.type === 'videoMessage')
      if (!isMedia) {
          return m.reply(
              `🎬 *ɢᴀɴᴛɪ ${LABEL.toUpperCase()}*\n\n` +
              `> Bhejein/reply video, ya bhejein link URL langsung\n` +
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
              return m.reply(`❌ *Gomen ne~* Nakaam mendownload video~ 🥺`)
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
