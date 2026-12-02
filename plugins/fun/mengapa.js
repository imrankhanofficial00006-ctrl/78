// cr: Abdul MD
// fun/mengapa — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/mengapa.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mengapa",
  "command": [
    "mengapa",
    "kenapa",
    "why"
  ],
  "category": "fun",
  "desc": "Tanya bot mengapa sesuatu",
  "usage": ".mengapa <pertanyaan>",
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
module.exports = __hm.plugin("fun/mengapa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mengapa.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'mengapa',
      alias: ['kenapa', 'why'],
      category: 'fun',
      description: 'Tanya bot mengapa sesuatu',
      usage: '.mengapa <sawal>',
      example: '.mengapa langit biru?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Karena memang sudah takdirnya begitu.',
      'Hmm, pertanyaan bagus! Aku juga bingung.',
      'Karena itulah cara kerjanya.',
      'Karena Tuhan berkehendak demikian.',
      'Aku nggak tau, cari di Google aja.',
      'Karena ya gitu aja.',
      'Mungkin karena kebetulan?',
      'Karena dunia memang penuh misteri.',
      'Hmm, sulit dijelaskan sih.',
      'Karena alam semesta bekerja dengan cara yang misterius.',
      'Aku juga penasaran, kenapa ya?',
      'Karena hal tersebut memang seharusnya terjadi.',
      'Pertanyaan yang bagus! Sayangnya aku nggak punya jawabannya.',
      'Karena itulah keunikan hidup.',
      'Karena setiap hal punya alasannya masing-masing.',
      'Hmm... aku butuh waktu untuk memikirkannya.',
      'Karena begitulah logikanya.',
      'Aku rasa karena memang harus begitu.',
      'Karena segala sesuatu saling berhubungan.',
      'Nah itu aku juga mikir!'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`🤔 *ᴍᴇɴɢᴀᴘᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .mengapa langit biru?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?\n*${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
