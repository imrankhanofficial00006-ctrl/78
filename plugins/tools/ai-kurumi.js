// cr: Abdul MD
// ai/ai-kurumi — satu file: metadata + kode feature (gabungan se engine2/plugins/ai/ai-kurumi.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "kurumi"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature kurumi (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-kurumi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-kurumi.js'
  const __hmExports = {};
  
  let handler = async (m, { conn, text }) => {
    if (!text) return m.reply("Masukkan teks.\nContoh: .kurumi kamu siapa?")
  
    try {
      const prompt = encodeURIComponent(
        "Kamu adalah Abdul MD Tokisaki dari anime Date A Live. " +
        "Kamu berbicara dengan gaya imut, sedikit nakal, ramah, hangat, " +
        "kadang menggoda, dan jangan menyebut dirimu sebagai AI."
      )
  
      const query = encodeURIComponent(text)
      const url = `https://api.deline.web.id/ai/openai?text=${query}&prompt=${prompt}`
  
      const res = await fetch(url)
      const data = await res.json()
  
      if (!data.status || !data.result) {
        return m.reply("AI Abdul MD nahi merespon.")
      }
  
      await conn.sendMessage(m.chat, {
        text: data.result,
        contextInfo: {
          externalAdReply: {
            title: "Abdul MD Tokisaki AI",
            thumbnailUrl: (/^https?:\/\//.test(String(global.thumbnail || '')) && global.thumbnail) || 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (err) {
      console.error(err)
      m.reply("Terjadi error waqt menghubungi AI Abdul MD.")
    }
  }
  
  handler.help = ['kurumi <teks>']
  handler.tags = ['ai']
  handler.command = /^kurumi$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
