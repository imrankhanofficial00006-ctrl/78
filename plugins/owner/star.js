// cr: Abdul MD
// owner/star — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/star.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "star",
  "command": [
    "star",
    "bintang"
  ],
  "category": "owner",
  "desc": "Beri/delete karein bintang pada Message",
  "usage": ".star (reply pesan) atau .star hapus (reply pesan)",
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
module.exports = __hm.plugin("owner/star", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/star.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: 'star',
      alias: ['bintang'],
      category: 'owner',
      description: 'Beri/delete karein bintang par paigham',
      usage: '.star (reply paigham) ya .star delete karein (reply paigham)',
      example: '.star',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      if (!m.quoted) {
          return m.reply(
              `⭐ *Abdul MD ᴀɪ sᴛᴀʀ*\n\n` +
              `"Chahte hain tandain paigham mana, Sayang~?" 🌟\n\n` +
              `> \`${m.prefix}star\` (reply paigham) — Beri bintang\n` +
              `> \`${m.prefix}star delete karein\` (reply paigham) — Delete karein bintang`
          )
      }
  
      const unstar = m.args[0]?.toLowerCase() === 'hapus' || m.args[0]?.toLowerCase() === 'unstar'
      const key = m.quoted.key
  
      m.react('⭐')
  
      try {
          await sock.chatModify({
              star: {
                  messages: [{ id: key.id, fromMe: key.fromMe }],
                  star: !unstar
              }
          }, m.chat)
  
          await m.react('✅')
          return m.reply(
              unstar
                  ? `❌ *ʙɪɴᴛᴀɴɢ ᴅɪʜᴀᴘᴜs*\n\n"Oke, bintangnya main delete karein ya~" 😴`
                  : `⭐ *ᴘᴇsᴀɴ ᴅɪᴛᴀɴᴅᴀɪ ʙɪɴᴛᴀɴɢ*\n\n"Yeay! Pesannya main bintangin~ 💖"`
          )
      } catch (err) {
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ ᴘᴀɴɢɢᴜɴɢ*\n\n` +
              `"Kyaa~ nakaam nih~" 🎤\n\n` +
              `> Masalah: ${err.message}`
          )
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
