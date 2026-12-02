// cr: Abdul MD
// religi/taubat — satu file: metadata + kode feature (gabungan se engine7/plugins/religi/taubat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "taubat",
  "command": [
    "taubat",
    "taubatnasuha",
    "taubat-nasuha",
    "doataubat"
  ],
  "category": "islam",
  "desc": "Panduan taubat nasuha lengkap ke sath doa, latin, arti, aur tata caranya",
  "usage": ".taubat",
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
module.exports = __hm.plugin("religi/taubat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/taubat.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'taubat',
      alias: ['taubatnasuha', 'taubat-nasuha', 'doataubat'],
      category: 'religi',
      description: 'Panduan taubat nasuha lengkap ke sath doa, latin, arti, aur tata caranya',
      usage: '.taubat',
      example: '.taubat',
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
  `🕌 *PANDUAN TAUBAT NASUHA*
  
  Hai ${m.pushName || 'Teman'} 🌙
  
  Taubat nasuha hai taubat jo dilakukan ke sath sungguh-sungguh kepada Allah SWT, disertai penyesalan atas dosa, meninggalkan dosa tersebut, aur bertekad ke liye nahi mengulanginya.
  
  ╭━━〔 📖 *CARA TAUBAT NASUHA* 〕━━╮
  ┃
  ┃ *1️⃣ Berhenti se dosa*
  ┃
  ┃ Tinggalkan perbuatan dosa jo
  ┃ ho raha dilakukan aur mat
  ┃ sengaja meneruskannya.
  ┃
  ┃ *2️⃣ Menyesali perbuatan*
  ┃
  ┃ Sesali dosa jo telah dilakukan
  ┃ ke sath sungguh-sungguh.
  ┃
  ┃ *3️⃣ Memohon ampun kepada Allah*
  ┃
  ┃ Perbanyak membaca istighfar aur
  ┃ memohon ampun kepada Allah SWT.
  ┃
  ┃ *4️⃣ Bertekad nahi mengulangi*
  ┃
  ┃ Berusaha ke sath sungguh-sungguh
  ┃ agar nahi wapis melakukan
  ┃ dosa tersebut.
  ┃
  ┃ *5️⃣ Agar menyangkut hak shakhs lain*
  ┃
  ┃ Kembalikan hak shakhs tersebut
  ┃ ya selesaikan kewajiban kepada
  ┃ shakhs jo dirugikan ke sath cara
  ┃ jo baik aur sahi.
  ┃
  ╰━━━━━━━━━━━━━━━━━━━━╯
  
  ╭━━〔 🤲 *DOA TAUBAT* 〕━━╮
  ┃
  ┃ *Arab:*
  ┃
  ┃ اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي
  ┃ ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ
  ┃ الذُّنُوبَ إِلَّا أَنْتَ،
  ┃ فَاغْفِرْ لِي مَغْفِرَةً مِنْ
  ┃ عِنْدِكَ، وَارْحَمْنِي،
  ┃ إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ
  ┃
  ┃ *Latin:*
  ┃
  ┃ Allahumma inni zhalamtu nafsi
  ┃ zhulman katsiran, wa laa
  ┃ yaghfirudz-dzunuuba illaa anta,
  ┃ faghfir lii maghfiratan min
  ┃ 'indika, warhamnii, innaka
  ┃ antal-ghafuurur-rahiim.
  ┃
  ┃ *Artinya:*
  ┃
  ┃ "Ya Allah, sesungguhnya main telah
  ┃ menzalimi diriku ke sath kezaliman
  ┃ jo banyak. Nahi maujood hai jo sakta hai
  ┃ mengampuni dosa kecuali Engkau.
  ┃ Maka ampunilah main ke sath
  ┃ ampunan se sisi-Mu aur
  ┃ rahmatilah main. Sesungguhnya
  ┃ Engkau Maha Pengampun dobara
  ┃ Maha Penyayang."
  ┃
  ╰━━━━━━━━━━━━━━━━━━━━╯
  
  ╭━━〔 📿 *ISTIGHFAR* 〕━━╮
  ┃
  ┃ أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ
  ┃
  ┃ *Latin:*
  ┃
  ┃ Astaghfirullaaha wa atuubu ilaih.
  ┃
  ┃ *Artinya:*
  ┃
  ┃ "Main memohon ampun kepada Allah
  ┃ aur main bertaubat kepada-Nya."
  ┃
  ╰━━━━━━━━━━━━━━━━━━━━╯
  
  ╭━━〔 🌙 *Baad BERBUAT DOSA* 〕━━╮
  ┃
  ┃ Mat berputus asa se rahmat
  ┃ Allah. Segeralah wapis kepada
  ┃ Allah ke sath memperbaiki diri,
  ┃ meninggalkan dosa, aur memperbanyak
  ┃ amal kebaikan.
  ┃
  ┃ Allah SWT berfirman:
  ┃
  ┃ *"Janganlah aap berputus asa
  ┃ se rahmat Allah."*
  ┃
  ┃ *(QS. Az-Zumar: 53)*
  ┃
  ╰━━━━━━━━━━━━━━━━━━━━╯
  
  ╭━━〔 💡 *Jo Zaroorat hai DIINGAT* 〕━━╮
  ┃
  ┃ 🤍 Allah Maha Pengampun
  ┃ 🤍 Mat sengaja menunda taubat
  ┃ 🤍 Tinggalkan dosa
  ┃ 🤍 Perbanyak istighfar
  ┃ 🤍 Perbanyak amal kebaikan
  ┃ 🤍 Berusaha menjadi zyada baik
  ┃
  ╰━━━━━━━━━━━━━━━━━━━━╯
  
  ✨ *Semoga Allah menerima taubat
  hum aur memberikan kekuatan
  ke liye menjadi pribadi jo zyada
  baik.*
  
  > 🕌 ZERO AI • Islamic Guide`
  
      await m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
