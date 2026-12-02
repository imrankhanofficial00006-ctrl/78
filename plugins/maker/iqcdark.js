// cr: Abdul MD
// maker/iqcdark — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "iqcdark"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature iqcdark",
  "usage": ".iqcdark"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/iqcdark", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/iqcdark.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  const uploadImage = __hmDef(require("../../lib/newlib/upload.js"));
  
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let who = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.fromMe ? conn.user.jid : m.sender
      let target = m.quoted ? m.quoted.sender : who
      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || ''
  
      let txt = text || (m.quoted && m.quoted.text ? m.quoted.text : '')
      if (!txt && !/image/.test(mime)) return m.reply(`text abhi nahi diisi\nmisaal: ${usedPrefix}${command} query`)
  
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          
          let imgUrl
          if (/image/.test(mime)) {
              let media = await q.download()
              imgUrl = await uploadImage(media)
          } else {
              try {
                  let ppUrl = await conn.profilePictureUrl(target, 'image')
                  let ppRes = await fetch(ppUrl)
                  let ppBuffer = Buffer.from(await ppRes.arrayBuffer())
                  imgUrl = await uploadImage(ppBuffer)
              } catch {
                  imgUrl = 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg'
              }
          }
          
          const timeNow = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).replace(":", ".");
  
          let url = `${global.web}/api/maker/iqcdark?apikey=${global.apikey?.vxapi}&txt=${encodeURIComponent(txt)}&imgUrl=${encodeURIComponent(imgUrl)}&timeStr=${encodeURIComponent(timeNow)}`
          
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
  handler.help = ['iqcdark']
  handler.tags = ['maker']
  handler.command = /^iqcdark$/i
  handler.limit = true;handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
