// cr: Abdul MD
// religi/istighfar — satu file: metadata + kode feature (gabungan se engine7/plugins/religi/istighfar.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "istighfar",
  "command": ["sayyidulistighfar", "sayyidul"],
  "category": "islam",
  "desc": "Sayyidul Istighfar (Doa Istighfar Terbaik) lengkap Arab, Latin, Arti, aur Keutamaan",
  "usage": ".istighfar",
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
module.exports = __hm.plugin("religi/istighfar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/istighfar.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'istighfar',
    alias: ['sayyidulistighfar', 'istighfar', 'sayyidul'],
    category: 'religi',
    description: 'Sayyidul Istighfar (Doa Istighfar Terbaik) lengkap Arab, Latin, Arti, aur Keutamaan',
    usage: '.istighfar',
    example: '.istighfar',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const caption = `🤲 *SAYYIDUL ISTIGHFAR*
  Doa Istighfar Terbaik (Penghulu Istighfar)
  
  📜 *Arab:*
  اَللَّهُمَّ أَنْتَ رَبِّيْ لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِيْ، فَاغْفِرْ لِيْ، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ
  
  🔤 *Latin:*
  Allahumma anta rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastatha'tu, a'udzu bika min syarri ma shana'tu, abu'u laka bini'matika 'alayya, wa abu'u laka bidzanbi, faghfir li, fa innahu la yaghfirudz dzunuba illa anta.
  
  💡 *Artinya:*
  Ya Allah, Engkau hai Tuhanku, nahi maujood hai Tuhan selain Engkau. Engkau telah menciptakanku aur main hai hamba-Mu. Main akan setia par perjanjian-Mu aur janji-Mu semampuku. Main berlindung kepada-Mu se kejahatan jo telah main perbuat. Main mengakui nikmat-Mu kepadaku, aur main mengakui dosaku. Maka ampunilah main, kyunke sesungguhnya nahi maujood hai jo mengampuni dosa kecuali Engkau.
  
  ✨ *Keutamaan Sayyidul Istighfar:*
  
  1. Doa istighfar terbaik jo diajarkan Rasulullah SAW
  2. Dibaca pagi aur petang → dijamin dakhil hon surga
  3. Dosa diampuni meskipun sebanyak buih di lautan
  4. Mendapat ketenangan hati aur perlindungan Allah
  5. Dibaca 3x baad sholat → diampuni dosanya
  
  📖 *Rasulullah SAW bersabda:*
  "Barang siapa membacanya ke sath yakin di pagi din, lalu meninggal par din wo, maka ia dakhil hon surga. Aur barang siapa membacanya ke sath yakin di malam din, lalu meninggal par malam wo, maka ia dakhil hon surga." (HR. Bukhari)
  
  📚 *Sumber:* HR. Bukhari (no. 6306)
  
  💗 *Abdul MD AI* • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🤲');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
