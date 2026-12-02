// cr: Abdul MD
// maker/qcwa — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "qcwa"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature qcwa",
  "usage": ".qcwa"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/maker/qcwa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/qcwa.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  const uploadImage = __hmDef(require("../../lib/newlib/upload.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) return m.reply(`teksnya abhi nahi diisi\nmisaal: ${usedPrefix}${command} halo`)
      
      let who = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.fromMe ? conn.user.jid : m.sender
      let pp
      try {
          let ppUrl = await conn.profilePictureUrl(who, 'image')
          let ppRes = await fetch(ppUrl)
          let ppBuffer = Buffer.from(await ppRes.arrayBuffer())
          pp = await uploadImage(ppBuffer)
      } catch {
          pp = 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/avatar_contact.png'
      }
      
      let name = await conn.getName(who)
      let phoneNum = '+' + who.split('@')[0].replace(/[^0-9]/g, '')
  
      m.reply('meherbani kar ke thora intezar karein, process ho raha hai')
      try {
          let url = `${global.web}/api/maker/qcwa?apikey=${global.apikey?.vxapi}&text=${encodeURIComponent(text)}&username=${encodeURIComponent(name)}&pp=${encodeURIComponent(pp)}&phone=${encodeURIComponent(phoneNum)}`
          let res = await fetch(url)
          let buffer = await res.arrayBuffer()
          await conn.sendFile(m.chat, Buffer.from(buffer), 'qcwa.png', '*HAIMIYA - MAKER*', m)
      } catch (e) {
          m.reply('server ho raha error, koshish karein dobara baad mein')
      }
  }
  handler.help = ['qcwa']
  handler.tags = ['maker']
  handler.command = /^qcwa$/i
  handler.limit = 1;
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
