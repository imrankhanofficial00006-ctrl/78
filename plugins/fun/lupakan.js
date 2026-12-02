// cr: Abdul MD
// fun/lupakan — satu file: metadata + kode feature (gabungan se engine7/plugins/fun/lupakan.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "lupakan",
  "command": [
    "lupakan"
  ],
  "category": "fun",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/lupakan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/lupakan.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "lupakan",
    alias: [],
    category: "fun",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  const handler = async (m, { conn, text, usedPrefix, command }) => {
    const quotes = [
      'Masa lalu adalah pelajaran, bukan penjara. Biarkan dirimu terbang lebih tinggi.',
      'Setiap hari adalah kesempatan baru untuk menjadi versi terbaik dari dirimu.',
      'Jangan biarkan kemarin mengambil terlalu banyak dari hari ini.',
      'Lupakan apa yang tidak bisa diubah, fokus pada apa yang bisa kamu lakukan sekarang.',
      'Kehidupan terlalu singkat untuk menyimpan dendam dan penyesalan.',
      'Masa depan menunggu mereka yang berani meninggalkan masa lalu.',
      'Kesalahan adalah guru terbaik, bukan musuh. Belajar dan lanjutkan.',
      'Kamu tidak bisa mengubah masa lalu, tapi kamu bisa membentuk masa depan.',
      'Setiap detik adalah kesempatan untuk memulai ulang.',
      'Lepaskan beban masa lalu dan rasakan kebebasan sejati.',
      'Hidup dimulai ketika kamu berhenti memikirkan apa yang seharusnya terjadi.',
      'Masa lalu tidak mendefinisikan siapa kamu, pilihan hari ini yang melakukannya.',
      'Jangan terjebak dalam cerita lama, tulis cerita baru yang lebih indah.',
      'Keberanian bukan tidak takut, tapi melangkah maju meski takut.',
      'Setiap orang berhak mendapatkan kesempatan kedua, termasuk dirimu sendiri.'
    ];
  
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    
    const message = `— lupakan masa lalu —
  
  ❀ motivasi :
  ${randomQuote}
  
  Ingat, aap zyada kuat se jo aap pikirkan. Masa depan bhara hua ke sath kemungkinan tak terbatas! 💪✨`;
  
    await conn.sendMessage(m.chat, { text: message }, { quoted: m });
  };
  
  handler.register = true;
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
