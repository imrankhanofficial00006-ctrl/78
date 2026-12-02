// cr: Abdul MD
// downloader/cnvmp3 — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cnvmp3",
    "cnvmp4"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cnvmp3",
  "usage": ""
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/downloader/cnvmp3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cnvmp3.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`*Format ghalat hai!*` + '\n\n' + `📌 *Misaal:* *${usedPrefix + command} https://www.youtube.com/watch?v=xxxx [mp3/mp4] [quality]*`)
      
      await m.react('⏳').catch(() => {})
      try {
          let apiKey = global.apikey?.vxapi
          let args = text.trim().split(' ')
          let targetUrl = args[0]
          let format = (args[1] || 'mp3').toLowerCase()
          let quality = args[2] || (format === 'mp4' ? '720' : '128')
          
          let apiUrl = `${global.web}/api/downloader/cnvmp3?apikey=${apiKey}&url=${encodeURIComponent(targetUrl)}&format=${encodeURIComponent(format)}&quality=${encodeURIComponent(quality)}`
          let res = await fetch(apiUrl)
          let json = await res.json()
          
          if (!json.status || !json.result) throw new Error(json.error || json.message || 'Gagal memproses konversi media CNV')
          
          let resData = json.result
          let downloadUrl = resData.download_url || resData.download || resData.url
          if (!downloadUrl) throw new Error('Link unduhan media nahi mila')
          
          let title = resData.title || 'Converted Media'
          let caption = `🎵 *${global.botname || 'BOT'} - CNV MEDIA DOWNLOADER*` + '\n\n' +
              `📌 *Unwan:* ${title}` + '\n' +
              `📦 *Format:* ${format.toUpperCase()}` + '\n' +
              `✨ *Request by:* ${m.pushName || 'User'}`
          
          if (format === 'mp4' || downloadUrl.includes('.mp4')) {
              await conn.sendMessage(m.chat, {
                  video: { url: downloadUrl },
                  caption: caption,
                  fileName: `${title.slice(0, 30) || 'video'}.mp4`
              }, { quoted: m })
          } else {
              await conn.sendMessage(m.chat, {
                  audio: { url: downloadUrl },
                  mimetype: 'audio/mpeg',
                  fileName: `${title.slice(0, 30) || 'audio'}.mp3`
              }, { quoted: m })
          }
          await m.react('✅').catch(() => {})
      } catch (e) {
          await m.react('❌').catch(() => {})
          m.reply(`❌ *Error:* ${e.message || 'Terjadi kesalahan pada server'}`)
      }
  }
  handler.help = ['cnvmp3 <url> [format] [quality]']
  handler.tags = ['downloader']
  handler.command = /^(cnvmp3|cnvmp4)$/i
  
  handler.limit = true
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
