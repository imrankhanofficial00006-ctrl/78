// cr: Abdul MD
// maker/fakeigprofile — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fakeigprofile"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fakeigprofile",
  "usage": ".fakeigprofile"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/fakeigprofile", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/fakeigprofile.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  const uploadImage = __hmDef(require("../../lib/newlib/upload.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`text abhi nahi diisi\nmisaal: ${usedPrefix}${command} username|bio|pengikut|mengikuti|postingan`)
      let [username, bio, pengikut, mengikuti, postingan] = text.split('|')
      if (!username || !bio || !pengikut || !mengikuti || !postingan) return m.reply(`Format ghalat hai!\nMisaal: ${usedPrefix}${command} username|bio|pengikut|mengikuti|postingan`)
      
      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || ''
      let pp = ''
  
      if (/image/.test(mime)) {
          let media = await q.download()
          pp = await uploadImage(media)
      } else {
          try {
              let who = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.fromMe ? conn.user.jid : m.sender
              let target = m.quoted ? m.quoted.sender : who
              let ppUrl = await conn.profilePictureUrl(target, 'image')
              let ppRes = await fetch(ppUrl)
              let ppBuffer = Buffer.from(await ppRes.arrayBuffer())
              pp = await uploadImage(ppBuffer)
          } catch {
              pp = 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/avatar_contact.png'
          }
      }
      
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          
          let url = new URL(`${global.web}/api/maker/fakeigprofile`)
          url.searchParams.append('apikey', global.apikey?.vxapi)
          url.searchParams.append('pp', pp)
          url.searchParams.append('username', username)
          url.searchParams.append('bio', bio)
          url.searchParams.append('pengikut', pengikut)
          url.searchParams.append('mengikuti', mengikuti)
          url.searchParams.append('postingan', postingan)
          
          let res = await fetch(url.toString())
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
  handler.help = ['fakeigprofile']
  handler.tags = ['maker']
  handler.command = /^fakeigprofile$/i
  handler.limit = true;handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
