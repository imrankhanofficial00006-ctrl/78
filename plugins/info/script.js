// cr: Abdul MD
// main/script — satu file: metadata + kode feature (gabungan se engine5/plugins/main/script.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "script",
  "command": [
    "sc"
  ],
  "category": "info",
  "desc": "Info source code bot",
  "usage": ".sc"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/script", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/script.js'
  const __hmExports = {};
  const handler = async (m, { sock, usedPrefix, text, getPluginStats }) => {
  	const info = getPluginStats()
  
  	let teks = `Hai @${m.sender.split("@")[0]}, neeche diye gaye hai maloomat tentang script *${global.namaBot}*
  
  *Source info*
  - Script name : ${global.namaBot}
  - Creator : ${global.namaOwner}
  - Script type : ${global.typeSc}
  - Total plugins : *${info.totalFiles}*
  - Library : ${global.library}
  - Version : ${global.versi}
  - Runtime : ${global.rtBot}
  - Database : ${global.data}
  
  *Fetures on bot*
  - Available *${info.totalFiles}* feature  
  - Auto reload Plugins, auto add command, & category command 
  - Set menu
  - Support rich mesage, a2ui, buttons, produk, call command with poll, dll (misaal code lumayan lengkap)
  - Auto deteksi, agar user ho chuka punya username akan ambil @lid & agar user abhi nahi memiliki username akan ambil jid
  - Template fake quoted 
  - No enc 100%
  - No newsletter follow 
  - Rapih & ter struktur
  - Stabil, no bad sessios 
  
  Dll chat saja.
  
  *📞 support contact:*
  - +${global.owner[0] || global.ownernumber}
  - ${global.tele}.t.me`
  
  const thumbUrl = (/^https?:\/\//.test(String(global.thumbnail || '')) && global.thumbnail) || 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg'
  await sock.sendMessage(m.chat, {
    text: teks,
    mentions: [m.sender],
    footer: "© " + (global.namaBot || global.botname),
    contextInfo: {
      mentionedJid: [m.sender],
      externalAdReply: {
        title: global.namaBot || global.botname,
        body: 'Script bot WhatsApp ' + (global.namaBot || global.botname),
        thumbnailUrl: thumbUrl,
        sourceUrl: global.saluran || '',
        mediaType: 1,
        renderLargerThumbnail: true
      }
    }
  }, { quoted: m })
  }
  
  handler.command = ['sc', 'script']
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
