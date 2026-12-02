// cr: Abdul MD
// maker/beautifulmeme — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "beautifulmeme"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature beautifulmeme",
  "usage": ".beautifulmeme"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/beautifulmeme", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/beautifulmeme.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let [image1, image2] = text.split('|')
      
      if (!image1 || !image2) {
          return m.reply(`Format ghalat hai!\nIstemal ki misaal:\n${usedPrefix}${command} link_gambar1|link_gambar2`)
      }
      
      if (!image1.startsWith('http') || !image2.startsWith('http')) {
          return m.reply('Kedua parameter zaroori hai berupa link (URL) tasveer jo valid (dimulai ke sath http/https)!')
      }
      
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          let url = `${global.web}/api/maker/beautifulmeme?apikey=${global.apikey?.vxapi}&image1=${encodeURIComponent(image1.trim())}&image2=${encodeURIComponent(image2.trim())}`
          
          let res = await fetch(url)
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
          m.reply('server ho raha error, koshish karein dobara baad mein')
      }
  }
  handler.help = ['beautifulmeme']
  handler.tags = ['maker']
  handler.command = /^beautifulmeme$/i
  handler.limit = true;handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
