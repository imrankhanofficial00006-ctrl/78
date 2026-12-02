// cr: Abdul MD
// owner/onlythisgrup — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/onlythisgrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "onlythisgrup",
  "command": [
    "onlythisgrup",
    "onlythisgroup",
    "lockgrup",
    "lockgroup"
  ],
  "category": "owner",
  "desc": "Bot sirf Active di Group ini saja",
  "usage": ".onlythisgrup",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/onlythisgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlythisgrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'onlythisgrup',
      alias: ['onlythisgroup', 'lockgrup', 'lockgroup'],
      category: 'owner',
      description: 'Bot sirf on di group ye saja',
      usage: '.onlythisgrup',
      example: '.onlythisgrup',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const db = getDatabase()
          const current = db.setting('onlyThisGroup') || null
  
          if (current && (current === m.chat || current.jid === m.chat)) {
              db.setting('onlyThisGroup', null)
              db.save()
              return m.reply(`🔓 *UNLOCKED*\n\nBot wapis on di sab group secara publik.`)
          }
  
          const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net'
          const groupMetadata = await sock.groupMetadata(m.chat).catch(() => null)
          
          if (!groupMetadata) {
              return m.reply(`❌ Nakaam mendapatkan metadata group.`)
          }
  
          const participants = groupMetadata.participants
          const isBotAdmin = participants.find(p => p.id === botNumber)?.admin !== null
  
          if (!isBotAdmin) {
              return m.reply(`❌ *AKSES DITOLAK*\n\nBot ka admin hona zaroori hai di group ye terlebih dahulu agar sakta hai mengambil link undangan (link group).`)
          }
  
          const inviteCode = await sock.groupInviteCode(m.chat).catch(() => null)
          
          if (!inviteCode) {
              return m.reply(`❌ Nakaam mengambil link undangan group. Pastikan bot hai admin jo sah.`)
          }
  
          const inviteLink = `https://chat.whatsapp.com/${inviteCode}`
          const groupName = groupMetadata.subject
  
          db.setting('onlyThisGroup', {
              jid: m.chat,
              name: groupName,
              link: inviteLink
          })
          db.save()
  
          await m.reply(
              `🔒 *LOCKED Kamyab*\n\n` +
              `Shuru karein abhi, bot sirf sakta hai istemal hota hai secara eksklusif di group:\n` +
              `*${groupName}*\n\n` +
              `User di group lain akan diarahkan ke liye bergabung melalui link:\n` +
              `${inviteLink}\n\n` +
              `Ketik \`.onlythisgrup\` dobara ke liye membuka key.`
          )
      } catch (error) {
          console.error(error)
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
