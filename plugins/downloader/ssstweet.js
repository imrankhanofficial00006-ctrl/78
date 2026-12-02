// cr: Abdul MD
// downloader/ssstweet — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ssstweet",
    "ssstwitter"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ssstweet",
  "usage": ".ssstweet <url>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/downloader/ssstweet", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/ssstweet.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`*Format ghalat hai!*` + '\n\n' + `📌 *Misaal:* *${usedPrefix + command} https://x.com/user/status/xxxx*`)
      
      await m.react('⏳').catch(() => {})
      try {
          let apiKey = global.apikey?.vxapi
          let url = `${global.web}/api/downloader/ssstweet?apikey=${apiKey}&url=${encodeURIComponent(text.trim())}`
          let res = await fetch(url)
          let json = await res.json()
          
          if (!json.status || !json.result) throw new Error(json.error || 'Gagal memproses tweet SSSTweet')
          
          let resData = json.result
          let medias = Array.isArray(resData) ? resData : (resData.media || [resData])
          if (!medias.length) throw new Error('Nahi maujood hai media mila')
          
          for (let i = 0; i < medias.length; i++) {
              let item = medias[i]
              let mediaUrl = typeof item === 'string' ? item : (item.url || item.download_url || item.download)
              if (!mediaUrl) continue
              
              let isVideo = item.type === 'video' || /\.(mp4|mov|avi)($|\?)/i.test(mediaUrl)
              let caption = `🐦 *${global.botname || 'BOT'} - SSSTWEET DOWNLOADER*` + (medias.length > 1 ? ` (${i + 1}/${medias.length})` : '') + '\n\n' +
                  `✨ *Request by:* ${m.pushName || 'User'}`
              
              if (isVideo) {
                  await conn.sendMessage(m.chat, {
                      video: { url: mediaUrl },
                      caption: caption,
                      fileName: `twitter_${Date.now()}.mp4`
                  }, { quoted: m })
              } else {
                  await conn.sendMessage(m.chat, {
                      image: { url: mediaUrl },
                      caption: caption
                  }, { quoted: m })
              }
          }
          await m.react('✅').catch(() => {})
      } catch (e) {
          await m.react('❌').catch(() => {})
          m.reply(`❌ *Error:* ${e.message || 'Terjadi kesalahan pada server'}`)
      }
  }
  handler.help = ['ssstweet <url>', 'ssstwitter <url>']
  handler.tags = ['downloader']
  handler.command = /^(ssstweet|ssstwitter)$/i
  
  handler.limit = true
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
