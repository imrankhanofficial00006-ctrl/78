// cr: Abdul MD
// talash/gdleaderboard — satu file: metadata + kode feature (gabungan se engine1/plugins/talash/gdleaderboard.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "gdleaderboard",
  "command": [
    "gdleaderboard",
    "gdlb",
    "gdtop",
    "gdstars",
    "gddemons",
    "gdmoons",
    "gddiamonds",
    "gdcreators",
    "gdcoins"
  ],
  "category": "search",
  "desc": "💖 Leaderboard Geometry Dash style Abdul MD (ID Version)",
  "usage": ".gdleaderboard [kategori] [jumlah]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/gdleaderboard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gdleaderboard.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ‎✧ Name    : gdstars (Abdul MD Idol ID ver.)
  ‎✧ Category: search
  **/
  
  const axios = require("axios")
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: "gdleaderboard",
      alias: [
          "gdlb",
          "gdtop",
          "gdstars",
          "gddemons",
          "gdmoons",
          "gddiamonds",
          "gdcreators",
          "gdcoins"
      ],
      category: "search",
      description: "💖 Leaderboard Geometry Dash style Abdul MD (ID Version)",
      usage: ".gdleaderboard [category] [jumlah]",
      example: ".gdleaderboard stars 10",
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = (m.text || "").trim().split(/\s+/)
      const category = (args[0] || "stars").toLowerCase()
  
      // 💖 MENU Madad
      if (["help", "format", "info"].includes(category)) {
          return m.reply(
  `💖✨ ɢᴇᴏᴍᴇᴛʀʏ ᴅᴀsʜ • Abdul MD ᴀɪ ᴇᴅɪsɪ ɪɴᴅᴏ ✨💖
  
  🌸 *“Main akan bersinar seperti bintang paling terang~!”* 🌸
  
  ━━━━━━━━━━━━━━
  📖 FORMAT:
  .gdleaderboard [category] [jumlah]
  
  📂 Category:
  ⭐ stars
  🌙 moons
  💎 diamonds
  😈 demons
  🪙 usercoins
  🎨 creators
  
  ━━━━━━━━━━━━━━
  💡 CONTOH:
  • .gdleaderboard stars
  • .gdleaderboard stars 10
  • .gdleaderboard demons 5
  
  ━━━━━━━━━━━━━━
  ⚙️ LIMIT:
  Minimal 3 • Maksimal 20 player
  
  💖 Abdul MD selalu melihat aap~ ✨`
          )
      }
  
      let limit = Number(args[1])
      if (isNaN(limit)) limit = 5
      if (limit < 3) limit = 3
      if (limit > 20) limit = 20
  
      await m.react("💫")
  
      try {
          const endpoints = {
              stars: "top-stars.json",
              moons: "top-moons.json",
              diamonds: "top-diamonds.json",
              demons: "top-demons.json",
              usercoins: "top-user-coins.json",
              creators: "top-creators.json",
              gdcoins: "top-user-coins.json"
          }
  
          const file = endpoints[category]
  
          if (!file) {
              return m.reply(
  `💔 *YAHH~ Category Nahi DIKENAL*
  
  🌸 Jo tersedia:
  ⭐ stars | 🌙 moons | 💎 diamonds
  😈 demons | 🪙 usercoins | 🎨 creators
  
  💫 Koshish karein dobara ya~`
              )
          }
  
          const { data } = await axios.get(
              `https://www.geometrydash.com/data/${file}`,
              { timeout: 30000 }
          )
  
          if (!Array.isArray(data)) {
              throw new Error("Data se server ghalat hai")
          }
  
          const titleMap = {
              stars: "⭐ Ranking Stars",
              moons: "🌙 Ranking Moons",
              diamonds: "💎 Ranking Diamonds",
              demons: "😈 Ranking Demons",
              usercoins: "🪙 Ranking User Coins",
              creators: "🎨 Ranking Creator Points"
          }
  
          const title = titleMap[category] || "Leaderboard"
  
          const format = v => Number(v ?? 0).toLocaleString()
  
          const rows = [
              ["🏅 Rank", "👤 Player", "⭐", "🌙", "💎", "😈", "🪙", "🎨"]
          ]
  
          for (let i = 0; i < Math.min(limit, data.length); i++) {
              const p = data[i]
  
              rows.push([
                  `#${p.globalRank || i + 1}`,
                  `💖 ${p.userName || "Tidak Diketahui"}`,
                  format(p.stars),
                  format(p.moons),
                  format(p.diamonds),
                  format(p.demons),
                  format(p.userCoins),
                  format(p.creatorScore)
              ])
          }
  
          const top = data[0]
  
          await m.react("💖")
  
          return await sock.sendTablehsn(
              m.chat,
              `💖✨ GEOMETRY DASH • LEADERBOARD Abdul MD ✨💖`,
              rows,
              m,
              {
                  header:
  `💖🌸 LEADERBOARD GLOBAL GEOMETRY DASH 🌸💖
  
  💫 “Main akan terus bersinar sampai sab shakhs melihatku~” 💫
  
  ━━━━━━━━━━━━━━
  📊 Category : ${title}
  🌍 Status   : Ranking Global Resmi
  📦 Total    : ${data.length.toLocaleString()} pemain
  📋 Tampil   : Top ${limit}
  
  ✨ Data langsung se server Geometry Dash ✨
  ━━━━━━━━━━━━━━`,
  
                  footer:
  `👑 💖 PEMAIN TERATAS 💖 👑
  
  🌸 Naam : ${top?.userName || "Tidak diketahui"}
  ⭐ Nilai: ${Number(top?.stars ?? 0).toLocaleString()}
  
  ━━━━━━━━━━━━━━
  💫 “Bintang nahi pernah berhenti bersinar~” 💫
  🎀 Abdul MD`
              }
          )
  
      } catch (error) {
          console.error(error)
  
          await m.react("💔")
  
          return m.reply(
  `💔✨ TERJADI Error ✨💔
  
  📛 Error: ${error.message}
  
  🌸 Kemungkinan:
  • Server dobara sibuk
  • Internet ahista
  • API Geometry Dash error
  
  💫 Baad mein dobara koshish karein ya~`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
