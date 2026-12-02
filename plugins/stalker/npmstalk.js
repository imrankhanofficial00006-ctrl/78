// cr: Abdul MD
// stalker/npmstalk — satu file: metadata + kode feature (gabungan se engine3/plugins/stalker/npmstalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "npmstalk",
  "command": [
    "npmstalk",
    "stalknpm",
    "npms"
  ],
  "category": "stalker",
  "desc": "Stalk akun NPM (Node Package Manager)",
  "usage": ".npmstalk <username>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [
      "firefly"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/npmstalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/npmstalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  const pluginConfig = {
      name: 'npmstalk',
      alias: ['stalknpm', 'npms'],
      category: 'stalker',
      description: 'Stalk akun NPM (Node Package Manager)',
      usage: '.npmstalk <username>',
      example: '.npmstalk hanya_haimiya',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  function shortNum(num) {
      if (!num) return '0'
      num = parseInt(num)
      if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1).replace('.0', '') + 'B'
      if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace('.0', '') + 'M'
      if (num >= 1_000) return (num / 1_000).toFixed(1).replace('.0', '') + 'K'
      return num.toString()
  }
  
  async function handler(m, { sock }) {
      const username = m.args[0]
      
      if (!username) {
          return m.reply(`📦 *ɴᴘᴍ sᴛᴀʟᴋ*\n\n> Daalein username NPM\n\n\`Misaal: ${m.prefix}npmstalk hanya_haimiya\``)
      }
      
      m.react('🔍')
      
      try {
          const res = await axios.get(`https://firefly.maiku.my.id/api/stalk-npm?apikey=${config.APIkey.firefly}&username=${encodeURIComponent(username)}`, {
              timeout: 30000
          })
          
          if (!res.data?.status || !res.data?.data) {
              m.react('❌')
              return m.reply(`❌ Username *${username}* nahi mila`)
          }
          
          const d = res.data.data
          const s = d.stats || {}
          
          let caption = `📦 *ɴᴘᴍ sᴛᴀʟᴋ*\n\n` +
              `👤 *Username:* ${d.username}\n` +
              `📛 *Naam:* ${d.name || '-'}\n` +
              `📧 *Email:* ${d.email || '-'}\n\n` +
              `📦 *Total Packages:* ${s.total_packages || 0}\n` +
              `📉 *Monthly Downloads:* ${shortNum(s.total_monthly_downloads)}\n\n` +
              `🔗 ${d.profile}\n\n`
              
          if (d.packages && d.packages.length > 0) {
              caption += `*List Package:*\n`
              d.packages.slice(0, 5).forEach((pkg, i) => {
                  caption += `> 📦 *${pkg.name}* (v${pkg.version})\n`
                  caption += `> 📉 ${shortNum(pkg.downloads_monthly)} dl/month\n`
                  caption += `> 📝 ${pkg.description}\n\n`
              })
          }
          
          m.react('✅')
          
          await sock.sendMessage(m.chat, {
              image: { url: d.avatar },
              caption
          }, { quoted: m })
          
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
