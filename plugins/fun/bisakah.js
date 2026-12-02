// cr: Abdul MD
// fun/bisakah — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/bisakah.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bisakah",
  "command": [
    "bisakah",
    "bisa"
  ],
  "category": "fun",
  "desc": "Tanya bot bisakah sesuatu",
  "usage": ".bisakah <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/bisakah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bisakah.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'bisakah',
      alias: ['bisa'],
      category: 'fun',
      description: 'Tanya bot bisakah sesuatu',
      usage: '.bisakah <sawal>',
      example: '.bisakah aku lulus ujian?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Bisa banget! Percaya diri aja!',
      'Hmm, kayaknya susah deh.',
      'Tentu bisa! Semangat!',
      'Nggak bisa, maaf.',
      'Mungkin bisa, kalau usaha keras.',
      'Pasti bisa! Jangan menyerah!',
      'Agak susah sih, tapi bisa dicoba.',
      'Bisa kok! Yakin deh!',
      'Kayaknya nggak deh.',
      'Bisa! Ayo buktikan!',
      'Hmm... aku ragu.',
      'Bisa banget! Gas terus!',
      'Nggak bisa, coba yang lain.',
      'Bisa! Percaya sama diri sendiri!',
      'Susah, tapi bukan berarti nggak mungkin.',
      'Absolutely! Kamu pasti bisa!',
      'Kayaknya perlu usaha ekstra nih.',
      'Bisa! Jangan ragukan dirimu!',
      'Hmm, coba lagi nanti deh.',
      'Bisa! Aku percaya kamu!'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`💪 *ʙɪsᴀᴋᴀʜ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .bisakah main lulus ujian?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
