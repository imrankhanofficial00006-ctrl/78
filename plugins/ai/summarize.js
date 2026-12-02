// cr: Abdul MD
// ai/summarize — satu file: metadata + kode feature (gabungan se engine1/plugins/ai/summarize.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "summarize",
  "command": [
    "summarize",
    "sum",
    "tldr",
    "rangkum"
  ],
  "category": "ai",
  "desc": "Rangkum artikel se URL, teks panjang, ya reply Message",
  "usage": ".summarize <url/teks> atau reply pesan panjang",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/summarize", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/summarize.js'
  const module = { exports: {} }; const exports = module.exports;
  const { f } = require("../../lib/ext/src/lib/undici.js")
  const axios = require('axios')
  
  const pluginConfig = {
      name: 'summarize',
      alias: ['sum', 'ringkas', 'tldr', 'rangkum'],
      category: 'ai',
      description: 'Rangkum artikel se URL, text panjang, ya reply paigham',
      usage: '.summarize <url/text> ya reply paigham panjang',
      example: '.summarize https://detik.com/artikel/xxx | .summarize teks panjang...',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 2,
      isEnabled: true
  }
  
  // ── Deteksi apakah string hai URL ─────────────────────────────────────────
  function isUrl(str) {
      try {
          const url = new URL(str)
          return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
          return false
      }
  }
  
  // ── Fetch & ekstrak text se URL (baghair browser) ─────────────────────────────
  async function fetchArticleText(url) {
      const res = await axios.get(url, {
          timeout: 15000,
          headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml'
          },
          maxContentLength: 5 * 1024 * 1024  // max 5MB
      })
  
      const html = res.data
  
      // Strip HTML tags & ekstrak text bersih
      let text = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/\s{2,}/g, ' ')
          .trim()
  
      // Ambil max 4000 karakter biar gak overlimit AI
      if (text.length > 4000) text = text.substring(0, 4000) + '...'
  
      return text
  }
  
  // ── Panggil AI banayein rangkum ───────────────────────────────────────────────────
  async function callAI(content, sourceType) {
      const prompt = `Aap hai Abdul MD, idol cerdas jo sakta hai merangkum konten ke sath baik~
  
  Rangkum ${sourceType} neeche diye gaye mein format jo menarik:
  - 📌 Topik bunyadi (1 kalimat)
  - 🔑 Poin-poin penting (3-5 poin, tiap poin 1-2 kalimat)
  - 💡 Kesimpulan singkat (1-2 kalimat)
  
  Istemal karein bahasa Indonesia jo natural aur mudah dipahami. Mat terlalu formal~
  
  Konten:
  ${content}`
  
      // Koshish karein nexray GPT-4o dulu
      try {
          const data = await f(`https://api.nexray.web.id/ai/chatgpt?text=${encodeURIComponent(prompt)}&model=gpt-4o`)
          if (data?.result) return data.result
      } catch {}
  
      // Fallback DeepSeek
      try {
          const data = await f(`https://api.nexray.web.id/ai/deepseek?text=${encodeURIComponent(prompt)}`)
          if (data?.result) return data.result
      } catch {}
  
      throw new Error('Sab AI endpoint nakaam')
  }
  
  async function handler(m, { sock }) {
      const args   = m.args || []
      const text   = args.join(' ').trim()
      const quoted = m.quoted
  
      // ── Validasi input ────────────────────────────────────────────────────────
      if (!text && !quoted) {
          return m.reply(
              `📝 *sᴜᴍᴍᴀʀɪᴢᴇ*\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ 🔗 URL artikel:\n` +
              `┃    \`${m.prefix}summarize https://second.com/...\`\n` +
              `┃\n` +
              `┃ 📄 Text langsung:\n` +
              `┃    \`${m.prefix}summarize text panjang...\`\n` +
              `┃\n` +
              `┃ 💬 Paigham ko reply karein panjang:\n` +
              `┃    reply paigham + \`${m.prefix}summarize\`\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> Support: artikel web, text biasa, reply paigham~ ✨`
          )
      }
  
      m.react('🕕')
  
      try {
          let content    = ''
          let sourceType = 'teks'
          let sourceInfo = ''
  
          // ── Mode 1: URL ───────────────────────────────────────────────────────
          if (text && isUrl(text.split(' ')[0])) {
              const url = text.split(' ')[0]
              sourceType = 'artikel'
              sourceInfo = `🔗 *URL:* ${url}`
  
              await m.reply(`🌐 *Mengambil konten artikel...*\n\n> Sabar ya~ Ai dobara baca artikelnya dulu! 💖`)
  
              try {
                  content = await fetchArticleText(url)
              } catch (err) {
                  return m.reply(
                      `❌ *Nakaam mengambil artikel~*\n\n` +
                      `> ${err.message}\n\n` +
                      `> Koshish karein paste text artikelnya langsung ya~`
                  )
              }
  
              if (content.length < 100) {
                  return m.reply(
                      `⚠️ *Konten terlalu pendek~*\n\n` +
                      `> Artikel ye mungkin butuh login ya JS rendering\n` +
                      `> Koshish karein copy-paste teksnya langsung~`
                  )
              }
  
          // ── Mode 2: Paigham ko reply karein ───────────────────────────────────────────────
          } else if (quoted && !text) {
              const quotedText = quoted.text || quoted.caption || ''
              if (!quotedText || quotedText.length < 50) {
                  return m.reply(
                      `⚠️ *Paigham jo di-reply terlalu pendek~*\n\n` +
                      `> Minimal 50 karakter biar Ai sakta hai rangkum ke sath baik~`
                  )
              }
              content    = quotedText
              sourceType = 'pesan'
              sourceInfo = `💬 *Sumber:* Paigham jo di-reply`
  
          // ── Mode 3: Text langsung ─────────────────────────────────────────────
          } else {
              content    = text
              sourceType = 'teks'
              sourceInfo = `📄 *Sumber:* Text langsung`
  
              if (content.length < 50) {
                  return m.reply(
                      `⚠️ *Text terlalu pendek~*\n\n` +
                      `> Minimal 50 karakter biar Ai sakta hai rangkum ke sath baik~\n` +
                      `> Ya bhejein URL artikel~`
                  )
              }
          }
  
          // ── Panggil AI ────────────────────────────────────────────────────────
          const result = await callAI(content, sourceType)
  
          m.react('✅')
          await m.reply(
              `📝 *ʀᴀɴɢᴋᴜᴍᴀɴ ᴀɪ*\n` +
              `${sourceInfo}\n\n` +
              `${result}\n\n` +
              `> ✨ *Dirangkum oleh Abdul MD~ 💖*`
          )
  
      } catch (err) {
          m.react('❌')
          await m.reply(
              `❌ *ɢᴀɢᴀʟ ᴍᴇʀᴀɴɢᴋᴜᴍ~*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya~ 🙏`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
