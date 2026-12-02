// cr: Abdul MD
// maker/fakelobbyff — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fakelobbyff"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fakelobbyff",
  "usage": ".fakelobbyff <nama>|<lobby>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/fakelobbyff", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/fakelobbyff.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`text abhi nahi diisi\nmisaal: ${usedPrefix}${command} naam | lobby`)
      
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          let [nama, lobby] = text.split('|').map(v => v.trim())
          if (!nama) return m.reply(`naam wajib diisi\nmisaal: ${usedPrefix}${command} naam | 5`)
  
          let url = `${global.web}/api/maker/fakelobbyff?apikey=${global.apikey?.vxapi}&nama=${encodeURIComponent(nama)}`
          if (lobby) url += `&lobby=${encodeURIComponent(lobby)}`
          
          let res = await fetch(url)
          if (!res.ok) throw new Error('API error')
          
          let buffer = await res.arrayBuffer()
          
          await conn.sendFile(m.chat, Buffer.from(buffer), 'result.jpg', `*HAIMIYA - MAKER*`, m)
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } catch (e) {
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply('server ho raha error, koshish karein dobara baad mein')
      }
  }
  handler.help = ['fakelobbyff <nama>|<lobby>']
  handler.tags = ['maker']
  handler.command = /^fakelobbyff$/i
  handler.limit = true;handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
