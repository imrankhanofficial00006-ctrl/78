// cr: Abdul MD
// talash/objectgeometrydash — satu file: metadata + kode feature (gabungan se engine1/plugins/talash/objectgeometrydash.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "objectgeometrydash",
  "command": [
    "objectgeometrydash",
    "objgd",
    "objgdsearch",
    "searchobjgd"
  ],
  "category": "search",
  "desc": "search karein, list, & Download PNG objek Geometry Dash se wiki resmi (geometrydash.wiki.gg)",
  "usage": ".objgd <nama objek> | .objgd <nomor> | .objgd --list [halaman]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/objectgeometrydash", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/objectgeometrydash.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios')
  
  const pluginConfig = {
      name: 'objectgeometrydash',
      alias: ['objgd', 'objgdsearch', 'searchobjgd'],
      category: 'search',
      description: 'Talash karein, list, & Download PNG objek Geometry Dash se wiki resmi (geometrydash.wiki.gg)',
      usage: '.objgd <naam objek> | .objgd <number> | .objgd --list [halaman]',
      example: '.objgd regular block 01',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  const RESULT_LIMIT = 8
  const LIST_PAGE_SIZE = 30
  const LIST_CACHE_TTL_MS = 10 * 60 * 1000 // 10 minute
  const CACHE_TTL_MS = 6 * 60 * 60 * 1000 // 6 ghanta
  const IMG_BASE = 'https://geometrydash.wiki.gg/images/'
  const HEADERS = {
      'User-Agent': 'HaimiyaBot/1.0 (+https://t.me/Haimiya)',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
  }
  
  // Sumber list objek: subkategori resmi "Level object images" di wiki.
  // Ye category jo dikurasi manual sama editor wiki (nahi hai tebakan/keyword),
  // jadi automatic gak nyampur sama icon/skin/item (jo punya category sendiri-sendiri).
  const OBJECT_CATEGORIES = [
      'Category:Animated_decor_images',
      'Category:Animated_hazard_images',
      'Category:Block_images',
      'Category:Ground_decor_images',
      'Category:Other_level_object_images',
      'Category:Outline_images',
      'Category:Pick-up_images',
      'Category:Pit_images',
      'Category:Platform_images',
      'Category:Portal_images',
      'Category:Pulsating_decor_images',
      'Category:Regular_decor_images',
      'Category:Rotating_decor_images',
      'Category:Saw-blade_images',
      'Category:Slope_images',
      'Category:Spike_images',
      'Category:Transporter_images',
      'Category:Trigger_images'
  ]
  
  // Cache index objek { filename, category } di memori, biar gak scrape ulang tiap kali maujood hai jo talash
  let objectIndexCache = {
      items: [],
      cachedAt: 0
  }
  let lastScrapeErrors = []
  
  // Cache list terakhir jo ditampilkan per chat, biar sakta hai dipilih istemal karein number
  // Map<chatId, { items: [{filename, category}], offset: number, timestamp: number }>
  const lastListCache = new Map()
  
  /**
   * Scrape satu halaman wiki (artikel ATAU kategori), ambil semua nama file .png yang direferensikan.
   */
  async function scrapePageFilenames(pageTitle) {
      const url = `https://geometrydash.wiki.gg/wiki/${pageTitle}`
      const { data: html } = await axios.get(url, {
          headers: HEADERS,
          timeout: 15000
      })
  
      const found = new Set()
      // Cocok ke liye: /images/Foo.png , /images/thumb/Foo.png/123px-Foo.png , dst
      const regex = /\/images\/(?:thumb\/)?([A-Za-z0-9_\-]+\.png)/gi
      let match
      while ((match = regex.exec(html)) !== null) {
          found.add(match[1])
      }
      return [...found]
  }
  
  function categoryLabel(categoryTitle) {
      return categoryTitle.replace(/^Category:/, '').replace(/_/g, ' ')
  }
  
  /**
   * Bangun / refresh index objek dari semua kategori resmi di OBJECT_CATEGORIES.
   * Nyimpen filename + kategori asalnya (kategori pertama yang ketemu, kalau ada di lebih dari satu).
   */
  async function refreshObjectIndex() {
      const map = new Map() // filename -> category label
      lastScrapeErrors = []
      for (const category of OBJECT_CATEGORIES) {
          try {
              const names = await scrapePageFilenames(category)
              for (const name of names) {
                  if (!map.has(name)) {
                      map.set(name, categoryLabel(category))
                  }
              }
          } catch (err) {
              const status = err.response?.status
              const msg = status ? `HTTP ${status}` : (err.code || err.message || String(err))
              lastScrapeErrors.push(`${category}: ${msg}`)
              console.error(`[objectgeometrydash] nakaam scrape ${category}:`, err.message || err)
          }
      }
      objectIndexCache = {
          items: [...map.entries()].map(([filename, category]) => ({ filename, category })),
          cachedAt: Date.now()
      }
      return objectIndexCache.items
  }
  
  async function getObjectIndex() {
      const isStale = Date.now() - objectIndexCache.cachedAt > CACHE_TTL_MS
      if (!objectIndexCache.items.length || isStale) {
          await refreshObjectIndex()
      }
      return objectIndexCache.items
  }
  
  /**
   * Pecah "RegularBlock01.png" jadi "regular block 01" biar bisa dicocokkan
   * dengan query berbasis kata seperti "regular block 01".
   */
  function normalizeName(filename) {
      return filename
          .replace(/\.png$/i, '')
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/([A-Za-z])(\d)/g, '$1 $2')
          .replace(/(\d)([A-Za-z])/g, '$1 $2')
          .replace(/[_\-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase()
  }
  
  function compact(str) {
      return str.replace(/\s+/g, '').toLowerCase()
  }
  
  /**
   * Cari kandidat objek yang cocok dengan query dari index lokal.
   * Mengembalikan array { filename, category, normalized, score } terurut dari paling cocok.
   */
  function findMatches(query, items) {
      const qTokens = normalizeName(query).split(' ').filter(Boolean)
      const qCompact = compact(query)
  
      const scored = []
      for (const item of items) {
          const normalized = normalizeName(item.filename)
          const nCompact = compact(normalized)
  
          let score = 0
          if (nCompact === qCompact) {
              score = 1000 // exact match (baghair spasi)
          } else if (nCompact.includes(qCompact)) {
              score = 500 // query hai substring persis se naam
          } else {
              const allTokensPresent = qTokens.every((t) => normalized.includes(t))
              if (allTokensPresent) {
                  score = 100 + qTokens.length
              }
          }
  
          if (score > 0) {
              scored.push({ filename: item.filename, category: item.category, normalized, score })
          }
      }
  
      scored.sort((a, b) => b.score - a.score)
      return scored
  }
  
  async function downloadBuffer(url) {
      const res = await axios.get(url, {
          headers: HEADERS,
          responseType: 'arraybuffer',
          timeout: 15000
      })
      return Buffer.from(res.data)
  }
  
  /**
   * Baca lebar & tinggi dari header PNG (chunk IHDR), tanpa perlu library gambar tambahan.
   */
  function getPngDimensions(buffer) {
      if (!buffer || buffer.length < 24) return null
      if (buffer.readUInt32BE(0) !== 0x89504e47) return null // signature PNG
      return {
          width: buffer.readUInt32BE(16),
          height: buffer.readUInt32BE(20)
      }
  }
  
  function cacheList(chatId, items, offset = 0) {
      lastListCache.set(chatId, { items, offset, timestamp: Date.now() })
  }
  
  function getCachedList(chatId) {
      const cached = lastListCache.get(chatId)
      if (!cached) return null
      if (Date.now() - cached.timestamp > LIST_CACHE_TTL_MS) {
          lastListCache.delete(chatId)
          return null
      }
      return cached
  }
  
  function errorReply(m, error) {
      m.react('❌')
      return m.reply(
          `『 💥 *E R R O R* 』\n\n` +
          `> ${error.message || 'Unknown error'}\n\n` +
          `> 💔 Maaf ya~ Ai nakaam kali ye...\n` +
          `> Baad mein dobara koshish karein ya~ 🌸`
      )
  }
  
  function noIndexReply(m) {
      m.react('❌')
      const detail = lastScrapeErrors.length
          ? '\n\n```' + lastScrapeErrors.slice(0, 6).join('\n') + '```'
          : ''
      return m.reply(
          `『 💥 *E R R O R* 』\n\n` +
          `> Ai nakaam ambil list objek se wiki 😢\n` +
          `> Koshish karein dobara beberapa waqt ya~${detail}`
      )
  }
  
  /**
   * Kirim gambar + dokumen PNG objek beserta caption info lengkap.
   */
  async function sendObject(m, sock, item) {
      try {
          const imgUrl = `${IMG_BASE}${item.filename}`
          const buffer = await downloadBuffer(imgUrl)
          const dimensions = getPngDimensions(buffer)
          const sizeKb = (buffer.length / 1024).toFixed(1)
          const normalized = normalizeName(item.filename)
  
          m.react('✅')
  
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption:
                  `『 🌟 *Abdul MD ᴀɪ* — ᴏʙᴊᴇᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ 🌟 』\n` +
                  `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
                  `🖼️ *Naam:* ${normalized}\n` +
                  `📁 *Filename:* ${item.filename}\n` +
                  `🏷️ *Category:* ${item.category || '-'}\n` +
                  (dimensions ? `📐 *Dimensi:* ${dimensions.width}x${dimensions.height}px\n` : '') +
                  `💾 *Ukuran file:* ${sizeKb} KB\n` +
                  `🔗 *Sumber:* ${imgUrl}\n\n` +
                  `> 💖 Ye objeknya~ file PNG-nya nyusul di bawah! ✨`
          }, { quoted: m })
  
          await sock.sendMessage(m.chat, {
              document: buffer,
              mimetype: 'image/png',
              fileName: item.filename
          }, { quoted: m })
      } catch (error) {
          errorReply(m, error)
      }
  }
  
  async function handleListCase(m, page) {
      m.react('⭐')
      try {
          const items = await getObjectIndex()
          if (!items.length) return noIndexReply(m)
  
          const sorted = [...items].sort((a, b) => a.filename.localeCompare(b.filename))
          const totalPages = Math.max(1, Math.ceil(sorted.length / LIST_PAGE_SIZE))
          const clampedPage = Math.min(Math.max(1, page), totalPages)
          const start = (clampedPage - 1) * LIST_PAGE_SIZE
          const pageItems = sorted.slice(start, start + LIST_PAGE_SIZE)
  
          cacheList(m.chat, pageItems, start)
  
          const list = pageItems
              .map((it, i) => `│ ${start + i + 1}. ${it.filename}`)
              .join('\n')
  
          m.react('✅')
          return m.reply(
              `『 📋 *ᴅᴀꜰᴛᴀʀ ᴏʙᴊᴇᴋ ɢᴇᴏᴍᴇᴛʀʏ ᴅᴀsʜ* 📋 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `📄 *Halaman:* ${clampedPage}/${totalPages}\n` +
              `📦 *Total objek:* ${sorted.length}\n\n` +
              list + '\n\n' +
              `💡 *Tips:*\n` +
              `• Ambil objek langsung istemal karein number: \`${m.prefix}objgd ${start + 1}\`\n` +
              `• Dekhein halaman lain: \`${m.prefix}objgd --list ${clampedPage + 1}\`\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `🌸 *Abdul MD* ✨`
          )
      } catch (error) {
          errorReply(m, error)
      }
  }
  
  async function handleNumberSelection(m, sock, number) {
      m.react('⭐')
      const cached = getCachedList(m.chat)
      if (!cached) {
          m.react('❌')
          return m.reply(
              `『 💔 *Abhi nahi Maujood hai List~* 』\n\n` +
              `> Abhi nahi maujood hai list objek on di chat ye nih~\n` +
              `> Koshish karein \`${m.prefix}objgd --list\` dulu ya banayein liat daftarnya~ 💕`
          )
      }
  
      const localIndex = number - 1 - cached.offset
      const item = cached.items[localIndex]
  
      if (!item) {
          m.react('❌')
          return m.reply(
              `『 💔 *Number Gak Valid~* 』\n\n` +
              `> Number \`${number}\` gak maujood hai di list jo dobara on~\n` +
              `> Koshish karein \`${m.prefix}objgd --list\` dobara banayein liat number jo valid~ 💕`
          )
      }
  
      return sendObject(m, sock, item)
  }
  
  async function handleSearch(m, sock, query) {
      m.react('⭐')
      try {
          const items = await getObjectIndex()
          if (!items.length) return noIndexReply(m)
  
          const matches = findMatches(query, items)
  
          if (!matches.length) {
              m.react('❌')
              return m.reply(
                  `『 💔 *Nahi Mila~* 』\n\n` +
                  `> Objek ke sath kata key \`${query}\` gak ketemu nih~\n` +
                  `> Koshish karein kata key lain, ya check karein \`${m.prefix}objgd --list\` ya~ 💕`
              )
          }
  
          const top = matches[0]
          const isConfident = top.score >= 500 || matches.length === 1
  
          if (isConfident) {
              return sendObject(m, sock, top)
          }
  
          // Beberapa kandidat mirip skor-nya -> dikhayein list, minta refine (sakta hai istemal karein number)
          const pageItems = matches.slice(0, RESULT_LIMIT)
          cacheList(m.chat, pageItems, 0)
  
          const list = pageItems
              .map((r, i) => `│ ${i + 1}. ${r.filename}`)
              .join('\n')
  
          m.react('✅')
          return m.reply(
              `『 🌟 *Abdul MD ᴀɪ* — ʜᴀsɪʟ ᴘᴇɴᴄᴀʀɪᴀɴ 🌟 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `🔍 *Kata key:* ${query}\n` +
              `📋 *Maujood hai beberapa objek jo mirip:*\n\n` +
              list + '\n\n' +
              `💡 *Tips:* Chunein istemal karein number, misaal: \`${m.prefix}objgd 1\`\n` +
              `ya ketik ulang istemal karein naam jo zyada spesifik~\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `🌸 *Abdul MD* ✨`
          )
      } catch (error) {
          errorReply(m, error)
      }
  }
  
  async function handler(m, { sock }) {
      const rawArgs = m.args.join(' ').trim()
  
      if (!rawArgs) {
          return m.reply(
              `『 🔍 *ᴄᴀʀɪ ᴏʙᴊᴇᴋ ɢᴇᴏᴍᴇᴛʀʏ ᴅᴀsʜ* 🔍 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `✨ *Istemal ka tareeqa:*\n` +
              `\`${m.prefix}objgd <naam objek>\`\n` +
              `\`${m.prefix}objgd <number>\` (se list terakhir)\n` +
              `\`${m.prefix}objgd --list [halaman]\`\n\n` +
              `💫 *Misaal:*\n` +
              `\`${m.prefix}objgd regular block 01\`\n` +
              `\`${m.prefix}objgd --list 2\`\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `> 💖 Ai bantu cariin objek GD-nya~ 🌸`
          )
      }
  
      // Case --list [halaman]
      if (/^--list\b/i.test(rawArgs)) {
          const rest = rawArgs.replace(/^--list\s*/i, '').trim()
          const page = parseInt(rest, 10) || 1
          return handleListCase(m, page)
      }
  
      // Chunein se list terakhir istemal karein number
      if (/^\d+$/.test(rawArgs)) {
          return handleNumberSelection(m, sock, parseInt(rawArgs, 10))
      }
  
      // Talash biasa by naam
      return handleSearch(m, sock, rawArgs)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
