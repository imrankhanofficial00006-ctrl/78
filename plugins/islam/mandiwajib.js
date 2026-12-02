// cr: Abdul MD
// religi/mandiwajib — satu file: metadata + kode feature (gabungan se engine7/plugins/religi/mandiwajib.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mandiwajib",
  "command": [
    "mandiwajib",
    "caramandiwajib",
    "mandi-wajib"
  ],
  "category": "islam",
  "desc": "Panduan cara mandi wajib beserta doa",
  "usage": ".mandiwajib",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/mandiwajib", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mandiwajib.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'mandiwajib',
      alias: ['caramandiwajib', 'mandiwajib', 'mandi-wajib'],
      category: 'religi',
      description: 'Panduan cara mandi wajib beserta doa',
      usage: '.mandiwajib',
      example: '.mandiwajib',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const text =
  `🕌 *PANDUAN MANDI WAJIB*
  
  Hai ${m.pushName || 'Darling'} 🌙
  
  Mandi wajib dilakukan ke liye menghilangkan hadas besar pehle melakukan ibadah jo mensyaratkan keadaan suci.
  
  ╭━━〔 📖 *NIAT* 〕━━╮
  ┃
  ┃ *Niat mandi wajib:*
  ┃
  ┃ "Main berniat mandi ke liye
  ┃ menghilangkan hadas besar
  ┃ kyunke Allah Ta'ala."
  ┃
  ╰━━━━━━━━━━━━━━╯
  
  🚿 *CARA MANDI WAJIB*
  
  1️⃣ *Niat*
     Niatkan mein hati ke liye
     menghilangkan hadas besar.
  
  2️⃣ *Mencuci tangan*
     Bersihkan kedua tangan.
  
  3️⃣ *Membersihkan bagian tubuh*
     Bersihkan bagian tubuh jo
     terkena kotoran/najis.
  
  4️⃣ *Berwudu*
     Lakukan wudu seperti wudu
     ke liye salat.
  
  5️⃣ *Membasahi kepala*
     Siram kepala hingga air
     mengenai kulit kepala aur
     tamam rambut.
  
  6️⃣ *Membasahi tamam tubuh*
     Siram aur ratakan air ke
     tamam tubuh. Pastikan nahi
     maujood hai bagian tubuh jo terlewat.
  
  7️⃣ *Khatam*
     Baad tamam tubuh terkena
     air, mandi wajib telah khatam.
  
  ╭━━〔 🤲 *DOA* 〕━━╮
  ┃
  ┃ Baad mandi wajib, nahi maujood hai
  ┃ doa sirf jo wajib dibaca.
  ┃
  ┃ Aap sakta hai membaca doa baad
  ┃ wudu agar menginginkannya.
  ┃
  ╰━━━━━━━━━━━━━━╯
  
  💡 *Note:*
  Jo paling penting mein mandi
  wajib hai *niat* aur memastikan
  air mengenai tamam tubuh.
  
  ✨ Semoga bermanfaat aur membantu
  aap menjaga kesucian pehle
  beribadah.
  
  > 🕌 ZERO AI • Islamic Guide`
  
      await m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
