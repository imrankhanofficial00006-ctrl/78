// cr: Abdul MD
// ai/ai-gemini — satu file: metadata + kode feature (gabungan se engine2/plugins/ai/ai-gemini.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "gai",
    "gem"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature gem (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-gemini", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-gemini.js'
  const __hmExports = {};
  /*
   * Gemini AI Chat - ESM Plugin (API Version)
   * Author : Abdul MD
   *
   * Command:
   * .gemini <prompt>
   */
  
  const handler = async (m, { conn, text, command, usedPrefix }) => {
      try {
          // Pengecekan input khali
          if (!text?.trim()) {
              return m.reply(
                  `❀ *Gemini AI*\n\n` +
                  `Contoh Penggunaan:\n` +
                  `• ${usedPrefix + command} halo\n` +
                  `• ${usedPrefix + command} buatkan kode javascript sederhana\n` +
                  `• ${usedPrefix + command} berita populer din ye`
              )
          }
  
          // [Opsional] Memberikan reaction agar user tahu bot ho raha memproses
          // await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } })
  
          const prompt = encodeURIComponent(text.trim())
          const model = 'gemini-3.6-flash'
          const apiUrl = `https://api.zavedya.id/v1/ai/gemini?prompt=${prompt}&model=${model}`
  
          // Menggunakan native fetch bawaan Node.js (Baghair zaroorat hai axios)
          const response = await fetch(apiUrl)
          
          if (!response.ok) {
              throw new Error(`API Error: ${response.status} ${response.statusText}`)
          }
  
          const data = await response.json()
  
          // Menyesuaikan ke sath struktur response API Zavedya (sakta hai data, nateeja, paigham, ya reply)
          const reply = data?.data || data?.result || data?.message || data?.reply
  
          if (!reply) {
              return m.reply('❌ Gemini nakaam memberikan respons jo valid se API.')
          }
  
          // Mengirimkan nateeja ke user
          return m.reply(reply)
  
      } catch (err) {
          console.error('[Gemini API Plugin Error]', err)
          return m.reply(`❌ *Terjadi Error*\n\n${err.message}`)
      }
  }
  
  // Konfigurasi handler bot
  handler.help = ['gemini <text>']
  handler.tags = ['ai']
  handler.command = /^(gemini|gem|gai)$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
