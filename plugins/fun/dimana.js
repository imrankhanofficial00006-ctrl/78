// cr: Abdul MD
// fun/dimana — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/dimana.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "dimana",
  "command": [
    "dimana",
    "where",
    "mana"
  ],
  "category": "fun",
  "desc": "Tanya bot dimana sesuatu",
  "usage": ".dimana <pertanyaan>",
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
module.exports = __hm.plugin("fun/dimana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dimana.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'dimana',
      alias: ['where', 'mana'],
      category: 'fun',
      description: 'Tanya bot dimana sesuatu',
      usage: '.dimana <sawal>',
      example: '.dimana jodohku berada?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Di dekatmu!',
      'Jauh di sana.',
      'Di tempat yang tidak kamu duga.',
      'Di hatimu.',
      'Di sekitar sini.',
      'Hmm, coba cari di kamar.',
      'Di luar sana, menunggumu.',
      'Di tempat yang sama denganmu.',
      'Di suatu tempat yang indah.',
      'Di balik pintu.',
      'Di sebelah kirimu.',
      'Di depan matamu!',
      'Jauh banget, di luar negeri mungkin?',
      'Di tempat yang penuh kenangan.',
      'Di mana-mana!',
      'Di dunia maya.',
      'Di alam mimpi.',
      'Di tempat rahasia.',
      'Hmm, susah dijelaskan lokasinya.',
      'Di tempat yang akan membuatmu bahagia.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`📍 *ᴅɪᴍᴀɴᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .dimana jodohku berada?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
