// cr: Abdul MD
// maker/photoqr — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "photoqr"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature photoqr",
  "usage": ".photoqr"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/photoqr", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/photoqr.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  const { uploadPomf } = require("../../lib/newlib/upload.js");
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || ''
      
      if (!text) return m.reply(`text abhi nahi diisi\nmisaal: ${usedPrefix}${command} text qr|prompt`)
      
      if (!mime || !mime.startsWith('image/')) return m.reply(`tasveer abhi nahi bheja gaya, reply/bhejein tasveer pake caption: ${usedPrefix}${command} text qr|prompt`)
      
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          
          let [qr_text, prompt] = text.split('|')
          
          let media = await q.download()
          let link = await uploadPomf(media)
          
          let url = `${global.web}/api/maker/photoqr?apikey=${(global.apikey?.vxapi)}&qr_text=${encodeURIComponent(qr_text)}&image_url=${encodeURIComponent(link)}`
          if (prompt) {
              url += `&prompt=${encodeURIComponent(prompt)}`
          }
          
          let res = await fetch(url)
          if (!res.ok) {
              let json = await res.json().catch(() => ({}))
              throw new Error(json.error || 'Server error')
          }
          
          let buffer = await res.arrayBuffer()
          
          try {
              await conn.sendFile(m.chat, Buffer.from(buffer), 'result.png', `*HAIMIYA - MAKER*`, m)
              await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
          } catch (e) {
              await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
              m.reply('nakaam bhej raha ya memproses medianya')
          }
      } catch (e) {
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply('server ho raha error: ' + e.message)
      }
  }
  handler.help = ['photoqr']
  handler.tags = ['maker']
  handler.command = /^photoqr$/i
  handler.limit = true;handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
