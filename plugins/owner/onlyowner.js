// cr: Abdul MD
// owner/onlyowner — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/onlyowner.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "onlyowner",
  "command": [
    "onlyowner",
    "onlyownerbot",
    "modeowner",
    "owneronly"
  ],
  "category": "owner",
  "desc": "Atur mode sirf owner jo bisa pakai bot (owner utama + owner tambahan + creator)",
  "usage": ".onlyowner on/off",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/onlyowner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlyowner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'onlyowner',
      alias: ['onlyownerbot', 'modeowner', 'owneronly'],
      category: 'owner',
      description: 'Atur mode sirf owner jo sakta hai istemal karein bot (owner bunyadi + owner izafi + creator)',
      usage: '.onlyowner on/off',
      example: '.onlyowner on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock, db }) {
      const args = m.args || []
      const mode = args[0]?.toLowerCase()
      
      if (!mode || (mode !== 'on' && mode !== 'off')) {
          return m.reply(
  `╭───〔 Abdul MD 𝗢𝗡𝗟𝗬𝗢𝗪𝗡𝗘𝗥 〕───⬣
  │
  │ ✦ *Cara Istemal karein*
  │
  │  𖦹 .onlyowner on  = On karein mode owner only
  │  𖦹 .onlyowner off = Band karein mode owner only
  │
  │ ✦ *Fungsi*
  │
  │  𖦹 Waqt on, Sirf owner bunyadi,
  │  𖦹 owner izafi, aur creator
  │  𖦹 jo sakta hai menggunakan bot
  │
  │ ✦ *Contoh*
  │
  │  𖦹 .onlyowner on
  │
  ╰──────────────────⬣`
          )
      }
      
      const isEnabled = mode === 'on'
      
      // Save karein ke database (global setting)
      db.setting('onlyOwnerMode', isEnabled)
      await db.save()
      
      const status = isEnabled ? '🟢 *AKTIF*' : '🔴 *NONAKTIF*'
      const pesan = isEnabled 
          ? `> Sirf *Owner Bunyadi, Owner Izafi & CREATOR* jo sakta hai menggunakan bot abhi!`
          : `> Sab *USER* sakta hai menggunakan bot abhi!`
      
      m.reply(
  `╭───〔 Abdul MD 𝗢𝗡𝗟𝗬𝗢𝗪𝗡𝗘𝗥 〕───⬣
  │
  │ ✦ *Status Mode*
  │
  │  ${status}
  │
  │ ${pesan}
  │
  │ ✦ *Tabdeel kiya gaya oleh*
  │  @${m.sender.split('@')[0]}
  │
  ╰──────────────────⬣`,
          { mentions: [m.sender] }
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
