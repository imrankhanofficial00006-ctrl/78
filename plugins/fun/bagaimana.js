// cr: Abdul MD
// fun/bagaimana — satu file: metadata + kode feature (gabungan se engine3/plugins/fun/bagaimana.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bagaimana",
  "command": [
    "bagaimana",
    "gimana",
    "how"
  ],
  "category": "fun",
  "desc": "Tanya bot bagaimana sesuatu",
  "usage": ".bagaimana <pertanyaan>",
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
module.exports = __hm.plugin("fun/bagaimana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bagaimana.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'bagaimana',
      alias: ['gimana', 'how'],
      category: 'fun',
      description: 'Tanya bot bagaimana sesuatu',
      usage: '.bagaimana <sawal>',
      example: '.bagaimana cara jadi sukses?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Caranya gampang, ya tinggal dilakuin aja!',
      'Hmm, susah dijelasin sih. Coba aja dulu!',
      'Dengan usaha dan doa pastinya.',
      'Ya begitulah caranya.',
      'Aku kurang tau sih, coba cari referensi lain.',
      'Pelan-pelan aja, nanti juga bisa.',
      'Dengan kerja keras dan pantang menyerah!',
      'Pertama, percaya sama diri sendiri dulu.',
      'Hmm, tiap orang beda-beda sih caranya.',
      'Ikutin kata hatimu aja.',
      'Belajar dari yang sudah berpengalaman.',
      'Step by step, jangan terburu-buru.',
      'Dengan tekad yang kuat!',
      'Mulai dari yang kecil dulu.',
      'Konsisten aja, nanti juga bisa.',
      'Jangan overthinking, langsung action!',
      'Gampang! Tinggal mulai aja!',
      'Caranya? Ya dicoba dulu!',
      'Dengan strategi yang tepat.',
      'Hmm, aku juga masih belajar sih.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`📋 *ʙᴀɢᴀɪᴍᴀɴᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .bagaimana cara jadi kamyab?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
