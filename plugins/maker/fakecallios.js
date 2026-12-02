// cr: Abdul MD
// maker/fakecallios — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fakecallios"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fakecallios",
  "usage": ".fakecallios"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/fakecallios", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/fakecallios.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  const uploadImage = __hmDef(require("../../lib/newlib/upload.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      let [nama, durasi] = text.split('|')
      if (!nama || !durasi) return m.reply(`text abhi nahi lengkap\nmisaal: ${usedPrefix}${command} naam|01:23:45`)
      
      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || ''
      let url = ''
      
      if (/image/.test(mime)) {
          let media = await q.download()
          url = await uploadImage(media)
      } else {
          try {
              let who = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.fromMe ? conn.user.jid : m.sender
              let target = m.quoted ? m.quoted.sender : who
              let ppUrl = await conn.profilePictureUrl(target, 'image')
              let ppRes = await fetch(ppUrl)
              let ppBuffer = Buffer.from(await ppRes.arrayBuffer())
              url = await uploadImage(ppBuffer)
          } catch {
              url = 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/avatar_contact.png'
          }
      }
      
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          let apiUrl = `${global.web}/api/maker/fakecallios?apikey=${global.apikey?.vxapi}&nama=${encodeURIComponent(nama)}&durasi=${encodeURIComponent(durasi)}`
          if (url) apiUrl += `&url=${encodeURIComponent(url)}`
          
          let res = await fetch(apiUrl)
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
  handler.help = ['fakecallios']
  handler.tags = ['maker']
  handler.command = /^fakecallios$/i
  handler.limit = true;handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
