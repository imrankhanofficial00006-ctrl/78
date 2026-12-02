// cr: Abdul MD
// downloader/stickertele — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stickertele",
    "telesticker"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stickertele",
  "usage": ".stickertele <url>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/downloader/stickertele", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/stickertele.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`*Format ghalat hai!*` + '\n\n' + `📌 *Misaal:* *${usedPrefix + command} https://t.me/addstickers/xxxx*`)
      
      await m.react('⏳').catch(() => {})
      try {
          let apiKey = global.apikey?.vxapi
          let url = `${global.web}/api/downloader/stickertele?apikey=${apiKey}&url=${encodeURIComponent(text.trim())}`
          let res = await fetch(url)
          let json = await res.json()
          
          if (!json.status || !json.data) throw new Error(json.error || 'Gagal mengambil sticker Telegram')
          
          let data = json.data
          let stickers = data.stickers || []
          if (!stickers.length) throw new Error('Nahi maujood hai stiker mila mein pack ye')
          
          await m.reply(`🏷️ *${global.botname || 'BOT'} - TELEGRAM STICKER DOWNLOADER*\n\n📦 Menemukan *${stickers.length}* stiker se pack *${data.title || 'Telegram'}* (${data.type || 'Biasa'}). Bhej raha 5 stiker pertama...`)
          
          for (let i = 0; i < Math.min(stickers.length, 5); i++) {
              let stUrl = stickers[i].url || stickers[i]
              if (!stUrl) continue
              await conn.sendMessage(m.chat, {
                  image: { url: stUrl },
                  caption: `🏷️ *Sticker ${i + 1}/${stickers.length}* ${stickers[i].emoji || ''}`
              }, { quoted: m }).catch(() => {})
          }
          await m.react('✅').catch(() => {})
      } catch (e) {
          await m.react('❌').catch(() => {})
          m.reply(`❌ *Error:* ${e.message || 'Terjadi kesalahan pada server'}`)
      }
  }
  handler.help = ['stickertele <url>', 'telesticker <url>']
  handler.tags = ['downloader']
  handler.command = /^(stickertele|telesticker|tgsticker)$/i
  
  handler.limit = true
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
