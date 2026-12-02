// cr: Abdul MD
// downloader/sfilemobidl — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sfilemobidl",
    "sfile2"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sfilemobidl",
  "usage": ".sfilemobidl <url>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/downloader/sfilemobidl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/sfilemobidl.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`*Format ghalat hai!*` + '\n\n' + `📌 *Misaal:* *${usedPrefix + command} https://sfile.mobi/xxxx*`)
      
      await m.react('⏳').catch(() => {})
      try {
          let apiKey = global.apikey?.vxapi
          let url = `${global.web}/api/downloader/sfilemobidl?apikey=${apiKey}&url=${encodeURIComponent(text.trim())}`
          let res = await fetch(url)
          let json = await res.json()
          
          if (!json.status || !json.result) throw new Error(json.error || 'Gagal memproses file SFile')
          
          let resData = json.result
          let downloadUrl = resData.download_url || resData.download || resData.url
          if (!downloadUrl) throw new Error('Link unduhan file SFile nahi mila')
          
          let fileName = resData.file_name || resData.filename || 'sfile_download'
          let size = resData.size_from_text || resData.size || '-'
          let author = resData.author_name || resData.uploader || '-'
          
          let caption = `📂 *${global.botname || 'BOT'} - SFILE DOWNLOADER V2*` + '\n\n' +
              `📄 *Naam File:* ${fileName}` + '\n' +
              `📏 *Ukuran:* ${size}` + '\n' +
              `👤 *Uploader:* ${author}` + '\n' +
              `✨ *Request by:* ${m.pushName || 'User'}`
          
          await conn.sendMessage(m.chat, {
              document: { url: downloadUrl },
              fileName: fileName,
              mimetype: 'application/octet-stream',
              caption: caption
          }, { quoted: m })
          
          await m.react('✅').catch(() => {})
      } catch (e) {
          await m.react('❌').catch(() => {})
          m.reply(`❌ *Error:* ${e.message || 'Terjadi kesalahan pada server'}`)
      }
  }
  handler.help = ['sfilemobidl <url>', 'sfile2 <url>']
  handler.tags = ['downloader']
  handler.command = /^(sfilemobidl|sfile2)$/i
  
  handler.limit = true
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
