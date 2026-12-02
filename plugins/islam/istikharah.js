// cr: Abdul MD
// religi/istikharah — satu file: metadata + kode feature (gabungan se engine7/plugins/religi/istikharah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "istikharah",
  "command": [
    "istikharah",
    "sholatistikharah",
    "istikhoroh",
    "istikharoh"
  ],
  "category": "islam",
  "desc": "Panduan Sholat Istikharah lengkap (tata cara, doa, waktu, aur keutamaan)",
  "usage": ".istikharah",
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
module.exports = __hm.plugin("religi/istikharah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/istikharah.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'istikharah',
    alias: ['sholatistikharah', 'istikhoroh', 'istikharoh'],
    category: 'religi',
    description: 'Panduan Sholat Istikharah lengkap (tata cara, doa, waqt, aur keutamaan)',
    usage: '.istikharah',
    example: '.istikharah',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const caption = `🕌 *SHOLAT ISTIKHARAH*
  Sholat ke liye meminta petunjuk terbaik se Allah
  
  📌 *Pengertian:*
  Sholat Istikharah hai sholat sunnah 2 rakaat ke liye meminta petunjuk Allah mein menentukan pilihan terbaik.
  
  ⏰ *Waqt:*
  Sakta hai dilakukan kapan saja, kecuali waqt terlarang sholat. Paling bunyadi di sepertiga malam.
  
  📋 *Tata Cara:*
  
  1️⃣ Niat Sholat Istikharah (2 rakaat)
  "Ushalli sunnatal istikharati rak'ataini lillahi ta'ala"
  
  2️⃣ Rakaat 1: Baca Al-Fatihah + Al-Kafirun
  Rakaat 2: Baca Al-Fatihah + Al-Ikhlas
  
  3️⃣ Baad salam, baca doa Istikharah
  
  🤲 *Doa Istikharah:*
  
  اَللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ
  
  Allahumma inni astakhiruka bi'ilmika, wa astaqdiruka bi qudratika, wa as-aluka min fadlikal 'azhim, fa innaka taqdiru wa la aqdiru, wa ta'lamu wa la a'lamu, wa anta 'allamul ghuyub.
  
  Ya Allah, main memohon petunjuk kepada-Mu ke sath ilmu-Mu, aur main memohon kemampuan se-Mu ke sath kekuatan-Mu, aur main memohon karunia-Mu jo agung. Sesungguhnya Engkau Maha Kuasa, ho raha main nahi kuasa, Engkau Maha Mengetahui ho raha main nahi mengetahui, aur Engkau Maha Mengetahui hal-hal jo gaib.
  
  🌙 *Kemudian dilanjutkan:*
  
  اَللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ
  
  Allahumma in kunta ta'lamu anna hadzal amra khairun li fi dini wa ma'asyi wa 'aqibati amri, faqdurhu li wa yassirhu li tsumma barik li fih.
  
  Ya Allah, agar Engkau mengetahui bahwa urusan ye baik bagiku mein agamaku, kehidupanku, aur akhir urusanku, maka takdirkanlah ia untukku, mudahkanlah ia untukku, kemudian berkahilah ia untukku.
  
  ✦ *Aur agar nahi baik:*
  
  وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ
  
  Wa in kunta ta'lamu anna hadzal amra syarrun li fi dini wa ma'asyi wa 'aqibati amri, fashrifhu 'anni wash-rifni 'anhu, waqdur liyal khaira haitsu kana tsumma ardini bih.
  
  Aur agar Engkau mengetahui bahwa urusan ye buruk bagiku mein agamaku, kehidupanku, aur akhir urusanku, maka jauhkanlah ia dariku, aur jauhkanlah main darinya, aur takdirkanlah untukku kebaikan di mana pun ia berada, kemudian ridhailah main dengannya.
  
  💡 *Keutamaan:*
  • Mendapat petunjuk terbaik se Allah
  • Terhindar se penyesalan
  • Menyerahkan urusan kepada Allah
  • Meningkatkan ketakwaan
  
  📚 *Sumber:* HR. Bukhari
  
  💗 *Abdul MD AI* • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🕌');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
