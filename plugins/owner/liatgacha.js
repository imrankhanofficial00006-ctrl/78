// cr: Abdul MD
// owner/liatgacha — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/liatgacha.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "liatgacha",
  "command": [
    "liatgacha",
    "lihat-gacha",
    "listgacha",
    "daftargacha",
    "lg"
  ],
  "category": "owner",
  "desc": "dekhein tamam karakter jo tersedia di database gacha",
  "usage": ".liat-gacha",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/liatgacha", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/liatgacha.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  // plugins/owner/liat-gacha.js
  
  const pluginConfig = {
      name: 'liatgacha',
      alias: ['lihat-gacha', 'listgacha', 'daftargacha', 'lg'],
      category: 'owner',
      description: 'dekhein sab karakter jo tersedia di database gacha',
      usage: '.liat-gacha',
      example: '.liat-gacha',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const DARLING_JSON_PATH = path.join(
      process.cwd(),
      'database',
      'darling.json'
  )
  
  function getDarlingList() {
      try {
          if (!fs.existsSync(DARLING_JSON_PATH)) {
              return []
          }
  
          const data = fs.readFileSync(DARLING_JSON_PATH, 'utf-8')
  
          if (!data || data.trim() === '') {
              return []
          }
  
          const json = JSON.parse(data)
  
          if (!json || !Array.isArray(json.characters)) {
              return []
          }
  
          return json.characters
  
      } catch (err) {
          console.error('[LiatGacha] Error baca JSON:', err)
          return []
      }
  }
  
  function formatDate(dateString) {
      try {
          if (!dateString) return '-'
  
          const date = new Date(dateString)
  
          if (isNaN(date.getTime())) return '-'
  
          return date.toLocaleDateString('id-ID', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
          })
  
      } catch {
          return '-'
      }
  }
  
  async function handler(m, { args = [], prefix = '.' }) {
  
      const characters = getDarlingList()
  
      if (!characters.length) {
          return m.reply(
  `╭━━〔 🎀 *LIST GACHA DARLING* 〕━━⬣
  │
  │ ❌ *Abhi nahi maujood hai karakter!*
  │
  │ 💡 *Cara add karein:*
  │    \`${prefix}add-gacha Naam | https://url.mp4\`
  │
  ╰━━━━━━━━━━━━━━━━━⬣`
          )
      }
  
      let totalVideos = 0
  
      for (const char of characters) {
  
          let urls = []
  
          if (Array.isArray(char.urls)) {
              urls = char.urls
          } else if (char.url) {
              urls = [char.url]
          }
  
          totalVideos += urls.length
      }
  
      let text = `╭━━〔 🎀 *LIST GACHA DARLING* 〕━━⬣
  │
  │ 📊 *Aadad-o-shumar*
  │ ├ 👥 Total Karakter: *${characters.length}*
  │ └ 🎬 Total Video: *${totalVideos}*
  │
  ╰━━━━━━━━━━━━━━━━━⬣
  
  `
  
      const isDetail =
          args.includes('--detail') ||
          args.includes('-d')
  
      if (isDetail) {
  
          for (let i = 0; i < characters.length; i++) {
  
              const char = characters[i]
  
              let urls = []
  
              if (Array.isArray(char.urls)) {
                  urls = char.urls
              } else if (char.url) {
                  urls = [char.url]
              }
  
              const totalVideoChar = urls.length
  
              const name = char.name || 'Tanpa Nama'
  
              const addedBy =
                  char.added_by ||
                  char.updated_by ||
                  'System'
  
              const addedAt =
                  char.added_at ||
                  char.updated_at ||
                  null
  
              const status =
                  char.updated_at
                      ? '🔄 Updated'
                      : '✨ Added'
  
              text += `╭━━〔 ${i + 1}. 💗 *${name}* 〕━━⬣
  │
  │ 📹 *Jumlah Video:* ${totalVideoChar}
  │ 👤 *By:* ${addedBy}
  │ 📅 *${status}:* ${formatDate(addedAt)}
  │
  `
  
              if (urls.length) {
  
                  text += `│ 🎬 *Preview URL:*
  `
  
                  const maxPreview = Math.min(urls.length, 3)
  
                  for (let j = 0; j < maxPreview; j++) {
  
                      let urlPreview = String(urls[j])
  
                      if (urlPreview.length > 45) {
                          urlPreview =
                              urlPreview.slice(0, 42) + '...'
                      }
  
                      text += `│    ${j + 1}. ${urlPreview}
  `
                  }
  
                  if (urls.length > 3) {
                      text += `│    ... aur ${urls.length - 3} video lainnya
  `
                  }
              }
  
              text += `│
  ╰━━━━━━━━━━━━━━━━━⬣
  
  `
          }
  
      } else {
  
          text += `╭━━〔 📋 *List KARAKTER* 〕━━⬣
  │
  `
  
          const emojis = [
              '💗',
              '💕',
              '🌸',
              '🎀',
              '✨',
              '💖',
              '💓',
              '💞',
              '🌟',
              '⭐'
          ]
  
          for (let i = 0; i < characters.length; i++) {
  
              const char = characters[i]
  
              let urls = []
  
              if (Array.isArray(char.urls)) {
                  urls = char.urls
              } else if (char.url) {
                  urls = [char.url]
              }
  
              const totalVideoChar = urls.length
  
              const addedBy =
                  char.added_by ||
                  char.updated_by ||
                  'System'
  
              const name = char.name || 'Tanpa Nama'
  
              const emoji =
                  emojis[i % emojis.length]
  
              text += `│ ${emoji} *${name}*
  │    ├ 🎬 ${totalVideoChar} video
  │    └ 👤 ${addedBy}
  │
  `
          }
  
          text += `╰━━━━━━━━━━━━━━━━━⬣
  
  💡 *Ketik* \`${prefix}liat-gacha --detail\` *ke liye dekhein detail lengkap*
  💡 *Delete karein karakter:* \`${prefix}del-gacha Naam\``
      }
  
      return m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
