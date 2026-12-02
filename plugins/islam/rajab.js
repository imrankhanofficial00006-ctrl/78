// cr: Abdul MD
// religi/rajab — satu file: metadata + kode feature (gabungan se engine7/plugins/religi/rajab.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "rajab",
  "command": [
    "rajab",
    "bulanrajab"
  ],
  "category": "islam",
  "desc": "Info lengkap tentang Bulan Rajab (doa, amalan, keutamaan, aur peristiwa penting)",
  "usage": ".rajab",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/rajab", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rajab.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'rajab',
    alias: ['bulanrajab', 'rajab'],
    category: 'religi',
    description: 'Maloomat lengkap tentang Mahina Rajab (doa, amalan, keutamaan, aur peristiwa penting)',
    usage: '.rajab',
    example: '.rajab',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const now = new Date();
    const year = now.getFullYear();
  
    // Perkiraan 1 Rajab 1448 H (berdasarkan kalender Hijriah)
    // 1 Rajab 1448 H jatuh sekitar 10 Desember 2026
    const targetDate = new Date('2026-12-10T00:00:00+07:00');
    const diffMs = targetDate - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
    let countdownText = '';
    let statusEmoji = '';
    let statusMessage = '';
  
    if (diffDays <= 0) {
      statusEmoji = '🌙';
      statusMessage = '✨ Bulan Rajab telah tiba! ✨';
      countdownText = '🌙 Bulan Allah yang penuh berkah!';
    } else {
      statusEmoji = '⏳';
      statusMessage = 'Menuju Bulan Rajab';
      countdownText = `${diffDays} din dobara`;
    }
  
    const caption = `🕌 *Mahina RAJAB*
  ${statusEmoji} ${statusMessage}
  
  📅 Tareekh: 1 Rajab 1448 H
  🌙 Waqt: Awal mahina Rajab
  📆 Perkiraan: ${targetDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
  ⏳ Countdown: ${countdownText}
  
  ✨ Keutamaan Mahina Rajab:
  1. Mahina Allah (Syahrullah) jo dimuliakan
  2. Ghalat satu se 4 mahina haram (suci)
  3. Pintu menuju Ramadhan (mahina persiapan)
  4. Malam Isra Miraj terjadi di mahina ye
  5. Doa-doa zyada mudah dikabulkan
  
  📋 Amalan jo Dianjurkan:
  • Puasa Sunnah (1 Rajab, 27 Rajab, ya senin-kamis)
  • Perbanyak Istighfar (Sayyidul Istighfar)
  • Membaca Doa Rajab
  • Shalat Sunnah Rajab (12 rakaat)
  • Bersedekah aur berbuat baik
  
  🤲 Doa Rajab:
  اَللَّهُمَّ بَارِكْ لَنَا فِيْ رَجَبٍ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ
  Allahumma barik lana fi Rajaba wa Sya'bana wa ballighna Ramadhan.
  Ya Allah, berkahilah kami di mahina Rajab aur Sya'ban, aur sampaikan kami ke mahina Ramadhan.
  
  🌙 Peristiwa Penting di Mahina Rajab:
  • 1 Rajab: Awal mahina Rajab
  • 13 Rajab: Din ulang saal Ali bin Abi Thalib
  • 27 Rajab: Isra Miraj Nabi Muhammad SAW
  
  📚 Sumber: HR. Bukhari, Muslim, aur kitab-kitab fiqih
  
  💗 Abdul MD AI • ${year}`;
  
    await m.reply(caption);
    await m.react('🕌');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
