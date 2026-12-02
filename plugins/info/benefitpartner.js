// cr: Abdul MD
// info/benefitpartner — satu file: metadata + kode feature (gabungan se engine7/plugins/info/benefitpartner.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "benefitpartner",
  "command": [
    "benefitpartner",
    "partnerbenefits",
    "keuntunganpartner"
  ],
  "category": "info",
  "desc": "dekhein keuntungan menjadi partner bot",
  "usage": ".benefitpartner",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/benefitpartner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/benefitpartner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'benefitpartner',
      alias: ['partnerbenefits', 'keuntunganpartner'],
      category: 'info',
      description: 'Dekhein keuntungan menjadi partner bot',
      usage: '.benefitpartner',
      example: '.benefitpartner',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
  
      const prefix = m.prefix || '.'
  
      let txt = `🤝 *BENEFIT PARTNER*\n\n`
      txt += `Keuntungan menjadi partner ${config.bot?.name || 'Bot'}:\n\n`
  
      txt += `🔓 *Akses Feature*\n`
      txt += `├ Sab feature premium terbuka\n`
      txt += `├ Taqat & koin unlimited\n`
      txt += `├ Akses command owner tertentu\n`
      txt += `└ Prioritas support\n\n`
  
      txt += `📦 *Panel Pterodactyl*\n`
      txt += `├ Sakta hai create server sendiri\n`
      txt += `├ Akses panel management\n`
      txt += `└ Sakta hai jualan panel (reseller)\n\n`
  
      txt += `💎 *Bonus*\n`
      txt += `├ +200.000 EXP waqt aktivasi\n`
      txt += `├ +20.000 Koin waqt aktivasi\n`
      txt += `├ Badge partner di profil\n`
      txt += `└ Akses early feature\n\n`
  
      txt += `💰 *Cara Jadi Partner*\n`
      txt += `├ Hubungi owner: ${config.owner?.name || 'Owner'}\n`
      txt += `├ Durasi: 30/60/90 din\n`
      txt += `└ Command: \`${prefix}addpartner\` (owner only)\n\n`
  
      txt += `📋 *Command Partner*\n`
      txt += `├ \`${prefix}cekpartner\` — Check karein status partner\n`
      txt += `├ \`${prefix}cekprem\` — Check karein status premium\n`
      txt += `├ \`${prefix}cekowner\` — Check karein role user\n`
      txt += `└ \`${prefix}listpartner\` — List partner\n\n`
  
      txt += `> _Hubungi owner ke liye info zyada lanjut_`
  
      await m.reply(txt)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
